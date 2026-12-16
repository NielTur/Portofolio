import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { renderCvHtml } from './cv-renderer.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const CV_DATA_PATH = path.join(ROOT_DIR, 'src', 'data', 'cv-data.json');
export const PUBLIC_CV_DIR = path.join(ROOT_DIR, 'public', 'cv');

const IMAGE_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export function loadPlaywright() {
  const candidates = [
    'playwright',
    path.join(
      process.env.APPDATA || '',
      'npm',
      'node_modules',
      '@playwright',
      'cli',
      'node_modules',
      'playwright',
    ),
    'C:/Users/User/AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright',
  ];
  for (const cand of candidates) {
    if (!cand) continue;
    try {
      const pw = require(cand);
      if (pw?.chromium) return pw;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export function resolvePhotoDataUri(photoUrl) {
  const raw = String(photoUrl ?? '').trim().replace(/^\/+/, '');
  if (!raw) return '';
  if (raw.startsWith('data:image/')) return raw;
  const resolved = path.resolve(ROOT_DIR, 'public', raw);
  const publicRoot = path.resolve(ROOT_DIR, 'public');
  if (!resolved.startsWith(publicRoot + path.sep)) return '';
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) return '';
  const ext = path.extname(resolved).toLowerCase();
  const mime = IMAGE_MIME[ext];
  if (!mime) return '';
  const buf = fs.readFileSync(resolved);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

export async function renderSinglePdfBuffer(cv, options = {}) {
  const pw = loadPlaywright();
  if (!pw) return null;
  const photoDataUri =
    options.variant === 'photo'
      ? options.photoDataUri || resolvePhotoDataUri(cv.photoUrl)
      : '';
  const html = renderCvHtml(cv, {
    lang: options.lang,
    variant: options.variant,
    phone: options.phone || '',
    photoDataUri,
  });
  const browser = await pw.chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const buffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });
    return buffer;
  } finally {
    await browser.close();
  }
}

/**
 * Generates public CV PDFs into public/cv/ — ALWAYS WITHOUT phone number.
 * Photo variants are only written when cv.photoUrl resolves to a real image file.
 */
export async function generatePublicCvPdfs() {
  const pw = loadPlaywright();
  if (!pw) {
    throw new Error('PLAYWRIGHT_NOT_FOUND');
  }
  const cv = JSON.parse(fs.readFileSync(CV_DATA_PATH, 'utf8'));
  fs.mkdirSync(PUBLIC_CV_DIR, { recursive: true });

  const photoDataUri = resolvePhotoDataUri(cv.photoUrl);
  const hasRealPhoto = Boolean(photoDataUri);

  const jobs = [
    { lang: 'en', variant: 'ats', filename: 'Dhaniel-Faturahman-CV-EN-ATS.pdf' },
    { lang: 'id', variant: 'ats', filename: 'Dhaniel-Faturahman-CV-ID-ATS.pdf' },
  ];
  if (hasRealPhoto) {
    jobs.push(
      { lang: 'en', variant: 'photo', filename: 'Dhaniel-Faturahman-CV-EN-Photo.pdf' },
      { lang: 'id', variant: 'photo', filename: 'Dhaniel-Faturahman-CV-ID-Photo.pdf' },
    );
  }

  const generated = [];
  const browser = await pw.chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const job of jobs) {
      const html = renderCvHtml(cv, {
        lang: job.lang,
        variant: job.variant,
        phone: '', // strictly never include personal phone in public PDFs
        photoDataUri: job.variant === 'photo' ? photoDataUri : '',
      });
      await page.setContent(html, { waitUntil: 'load' });
      const outPath = path.join(PUBLIC_CV_DIR, job.filename);
      await page.pdf({
        path: outPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      });
      const sizeKb = Math.round((fs.statSync(outPath).size / 1024) * 10) / 10;
      generated.push({ filename: job.filename, url: `cv/${job.filename}`, sizeKb });
    }
  } finally {
    await browser.close();
  }

  return { generated, hasRealPhoto };
}

// Run when invoked directly via `node scripts/generate-cv-pdfs.mjs`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generatePublicCvPdfs()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error(err.message || err);
      process.exit(1);
    });
}
