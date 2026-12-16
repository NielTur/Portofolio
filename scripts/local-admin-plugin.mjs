import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { renderCvHtml } from './cv-renderer.mjs';
import {
  CV_DATA_PATH,
  ROOT_DIR,
  generatePublicCvPdfs,
  renderSinglePdfBuffer,
  resolvePhotoDataUri,
} from './generate-cv-pdfs.mjs';

const CONTENT_PATH = path.join(ROOT_DIR, 'src', 'data', 'portfolio-content.json');
const MAX_BODY_BYTES = 10 * 1024 * 1024; // 10 MB for file uploads
const ALLOWED_EXTS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp']);
const BLOCKED_PHONE_KEYS = new Set(['phone', 'phonenumber', 'phone_number', 'whatsapp', 'wa', 'mobile', 'tel']);

function isLoopbackRequest(req) {
  const addr = req.socket?.remoteAddress || '';
  const okAddr = addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
  const host = String(req.headers?.host || '').split(':')[0].toLowerCase();
  const okHost = host === 'localhost' || host === '127.0.0.1';
  return okAddr && okHost;
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function stripPhoneFields(node) {
  if (Array.isArray(node)) return node.map(stripPhoneFields);
  if (node && typeof node === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(node)) {
      if (BLOCKED_PHONE_KEYS.has(k.toLowerCase())) continue;
      clean[k] = stripPhoneFields(v);
    }
    return clean;
  }
  return node;
}

function listPublicDir(subdir) {
  const dir = path.join(ROOT_DIR, 'public', subdir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => fs.statSync(path.join(dir, f)).isFile())
    .sort();
}

function sanitizeFilename(raw) {
  const base = path.basename(String(raw || '').trim());
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-');
  return cleaned.length > 0 ? cleaned : null;
}

function runGit(args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd: ROOT_DIR, timeout: 4000 }, (err, stdout) => {
      if (err) return resolve('');
      resolve(String(stdout || '').trim());
    });
  });
}

/**
 * Vite dev-only plugin serving the local Admin API at /__admin/*.
 * Never invoked during `vite build` or deployed to production hosting.
 */
export function localAdminPlugin() {
  return {
    name: 'local-portfolio-admin-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith('/__admin/')) return next();

        if (!isLoopbackRequest(req)) {
          return sendJson(res, 403, { error: 'Admin API is restricted to localhost only.' });
        }

        try {
          if (req.method === 'GET' && url === '/__admin/data') {
            const content = JSON.parse(fs.readFileSync(CONTENT_PATH, 'utf8'));
            const cv = JSON.parse(fs.readFileSync(CV_DATA_PATH, 'utf8'));
            const hasPhoto = Boolean(resolvePhotoDataUri(cv.photoUrl));
            return sendJson(res, 200, {
              content,
              cv,
              hasPhoto,
              files: {
                cv: listPublicDir('cv'),
                certificates: listPublicDir('certificates'),
              },
            });
          }

          if (req.method === 'POST' && url === '/__admin/save-content') {
            const body = await readJsonBody(req);
            if (!body || typeof body !== 'object' || !body.hero || !body.bio) {
              return sendJson(res, 400, { error: 'Invalid portfolio content payload.' });
            }
            fs.writeFileSync(CONTENT_PATH, JSON.stringify(body, null, 2) + '\n', 'utf8');
            return sendJson(res, 200, { ok: true });
          }

          if (req.method === 'POST' && url === '/__admin/save-cv') {
            const body = await readJsonBody(req);
            if (!body || typeof body !== 'object' || !body.fullName) {
              return sendJson(res, 400, { error: 'Invalid CV data payload.' });
            }
            // Enforce privacy: personal phone numbers must never be stored in Git.
            const sanitized = stripPhoneFields(body);
            fs.writeFileSync(CV_DATA_PATH, JSON.stringify(sanitized, null, 2) + '\n', 'utf8');
            return sendJson(res, 200, { ok: true });
          }

          if (req.method === 'POST' && url === '/__admin/upload') {
            const { folder, filename, dataUrl } = await readJsonBody(req);
            if (folder !== 'cv' && folder !== 'certificates') {
              return sendJson(res, 400, { error: 'Allowed folders: cv, certificates.' });
            }
            const safeName = sanitizeFilename(filename);
            if (!safeName) return sendJson(res, 400, { error: 'Invalid filename.' });
            const ext = path.extname(safeName).toLowerCase();
            if (!ALLOWED_EXTS.has(ext)) {
              return sendJson(res, 400, { error: `Unsupported file type: ${ext}` });
            }
            const match = /^data:[^;]+;base64,(.+)$/.exec(String(dataUrl || ''));
            if (!match) return sendJson(res, 400, { error: 'Invalid base64 dataUrl.' });
            const buf = Buffer.from(match[1], 'base64');
            if (buf.length > 8 * 1024 * 1024) {
              return sendJson(res, 413, { error: 'File exceeds 8 MB limit.' });
            }
            const targetDir = path.resolve(ROOT_DIR, 'public', folder);
            fs.mkdirSync(targetDir, { recursive: true });
            const targetPath = path.resolve(targetDir, safeName);
            if (!targetPath.startsWith(targetDir + path.sep)) {
              return sendJson(res, 400, { error: 'Invalid target path.' });
            }
            fs.writeFileSync(targetPath, buf);
            return sendJson(res, 200, { ok: true, path: `${folder}/${safeName}`, filename: safeName });
          }

          if (req.method === 'POST' && url === '/__admin/cv-preview') {
            const { cv, lang, variant, phone } = await readJsonBody(req);
            const photoDataUri = variant === 'photo' ? resolvePhotoDataUri(cv?.photoUrl) : '';
            const html = renderCvHtml(cv || {}, {
              lang: lang === 'id' ? 'id' : 'en',
              variant: variant === 'photo' ? 'photo' : 'ats',
              phone: String(phone || ''),
              photoDataUri,
            });
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(html);
            return;
          }

          if (req.method === 'POST' && url === '/__admin/publish-cv') {
            try {
              const result = await generatePublicCvPdfs();
              return sendJson(res, 200, { ok: true, ...result });
            } catch (err) {
              if (err.message === 'PLAYWRIGHT_NOT_FOUND') {
                return sendJson(res, 501, {
                  error: 'Chromium/Playwright not installed locally.',
                  fallbackPrint: true,
                });
              }
              throw err;
            }
          }

          if (req.method === 'POST' && url === '/__admin/download-cv-pdf') {
            const { cv, lang, variant, phone } = await readJsonBody(req);
            const buf = await renderSinglePdfBuffer(cv || {}, {
              lang: lang === 'id' ? 'id' : 'en',
              variant: variant === 'photo' ? 'photo' : 'ats',
              phone: String(phone || ''),
            });
            if (!buf) {
              return sendJson(res, 501, {
                error: 'Chromium/Playwright not installed locally.',
                fallbackPrint: true,
              });
            }
            const tagLang = lang === 'id' ? 'ID' : 'EN';
            const tagVar = variant === 'photo' ? 'Photo' : 'ATS';
            const tagPriv = String(phone || '').trim() ? '-Private' : '';
            const dlName = `Dhaniel-Faturahman-CV-${tagLang}-${tagVar}${tagPriv}.pdf`;
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${dlName}"`);
            res.setHeader('Cache-Control', 'no-store');
            res.end(buf);
            return;
          }

          if (req.method === 'GET' && url === '/__admin/git-status') {
            const [status, ahead] = await Promise.all([
              runGit(['status', '--short']),
              runGit(['rev-list', '--count', 'origin/main..HEAD']),
            ]);
            return sendJson(res, 200, {
              status: status ? status.split('\n') : [],
              aheadCount: Number(ahead) || 0,
            });
          }

          return sendJson(res, 404, { error: 'Unknown admin endpoint.' });
        } catch (err) {
          const code =
            err?.message === 'PAYLOAD_TOO_LARGE'
              ? 413
              : err?.message === 'INVALID_JSON'
                ? 400
                : 500;
          return sendJson(res, code, { error: err?.message || 'Internal error' });
        }
      });
    },
  };
}
