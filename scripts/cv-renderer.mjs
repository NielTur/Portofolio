/**
 * Single-source-of-truth ATS-friendly A4 CV HTML renderer.
 * Used by:
 *   - scripts/generate-cv-pdfs.mjs (CLI public PDF generation)
 *   - scripts/local-admin-plugin.mjs (live iframe preview & private browser download)
 */

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pick(field, lang) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[lang] || field.en || field.id || '';
}

function safeHref(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
  return '';
}

const LABELS = {
  en: {
    summary: 'Professional Summary',
    skills: 'Technical Skills',
    projects: 'Selected Projects',
    experience: 'Experience & Organization',
    education: 'Education',
    certifications: 'Certifications & Credentials',
    gpa: 'GPA',
    photoPlaceholder: 'Upload formal\nphoto in Admin',
  },
  id: {
    summary: 'Ringkasan Profil',
    skills: 'Keahlian Teknis',
    projects: 'Proyek Pilihan',
    experience: 'Pengalaman & Organisasi',
    education: 'Pendidikan',
    certifications: 'Sertifikasi & Kredensial',
    gpa: 'IPK',
    photoPlaceholder: 'Unggah foto\nformal di Admin',
  },
};

export function renderCvHtml(cv, options = {}) {
  const lang = options.lang === 'id' ? 'id' : 'en';
  const variant = options.variant === 'photo' ? 'photo' : 'ats';
  const phone = String(options.phone ?? '').trim();
  const photoDataUri = String(options.photoDataUri ?? '').trim();
  const t = LABELS[lang];

  const contactParts = [];
  if (cv.location) contactParts.push(`<span>${esc(cv.location)}</span>`);
  if (phone) {
    const tel = phone.replace(/[^\d+]/g, '');
    contactParts.push(
      tel
        ? `<a href="tel:${esc(tel)}">${esc(phone)}</a>`
        : `<span>${esc(phone)}</span>`,
    );
  }
  if (cv.email) {
    contactParts.push(`<a href="mailto:${esc(cv.email)}">${esc(cv.email)}</a>`);
  }
  if (cv.linkedinUrl) {
    const href = safeHref(cv.linkedinUrl);
    contactParts.push(
      href
        ? `<a href="${esc(href)}">${esc(cv.linkedinLabel || cv.linkedinUrl)}</a>`
        : `<span>${esc(cv.linkedinLabel || cv.linkedinUrl)}</span>`,
    );
  }
  if (cv.githubUrl) {
    const href = safeHref(cv.githubUrl);
    contactParts.push(
      href
        ? `<a href="${esc(href)}">${esc(cv.githubLabel || cv.githubUrl)}</a>`
        : `<span>${esc(cv.githubLabel || cv.githubUrl)}</span>`,
    );
  }
  if (cv.portfolioUrl) {
    const href = safeHref(cv.portfolioUrl);
    contactParts.push(
      href
        ? `<a href="${esc(href)}">${esc(cv.portfolioLabel || cv.portfolioUrl)}</a>`
        : `<span>${esc(cv.portfolioLabel || cv.portfolioUrl)}</span>`,
    );
  }

  const skillsHtml = (cv.skillGroups || [])
    .filter((g) => pick(g.label, lang) || g.items)
    .map(
      (g) =>
        `<div class="skill-row"><strong>${esc(pick(g.label, lang))}:</strong> ${esc(g.items)}</div>`,
    )
    .join('\n');

  const projectsHtml = (cv.projects || [])
    .map((p) => {
      const bullets = (p.bullets?.[lang] || p.bullets?.en || [])
        .map((b) => String(b).trim())
        .filter(Boolean)
        .map((b) => `<li>${esc(b)}</li>`)
        .join('');
      const metaLeft = [pick(p.role, lang), p.stack].filter(Boolean).join(' · ');
      const repoHref = p.repoLabel
        ? safeHref(p.repoLabel.startsWith('http') ? p.repoLabel : `https://${p.repoLabel}`)
        : '';
      return `
        <article class="entry">
          <div class="entry-head">
            <h3 class="entry-title">${esc(p.name)}</h3>
            <span class="entry-period">${esc(pick(p.period, lang))}</span>
          </div>
          <div class="entry-sub">
            <span>${esc(metaLeft)}</span>
            ${
              p.repoLabel
                ? repoHref
                  ? `<a class="entry-link" href="${esc(repoHref)}">${esc(p.repoLabel)}</a>`
                  : `<span class="entry-link">${esc(p.repoLabel)}</span>`
                : ''
            }
          </div>
          ${bullets ? `<ul class="bullets">${bullets}</ul>` : ''}
        </article>`;
    })
    .join('\n');

  const expHtml = (cv.experience || [])
    .map((e) => {
      const bullets = (e.bullets?.[lang] || e.bullets?.en || [])
        .map((b) => String(b).trim())
        .filter(Boolean)
        .map((b) => `<li>${esc(b)}</li>`)
        .join('');
      return `
        <article class="entry">
          <div class="entry-head">
            <h3 class="entry-title">${esc(pick(e.role, lang))}</h3>
            <span class="entry-period">${esc(pick(e.period, lang))}</span>
          </div>
          <div class="entry-sub"><span>${esc(e.organization)}</span></div>
          ${bullets ? `<ul class="bullets">${bullets}</ul>` : ''}
        </article>`;
    })
    .join('\n');

  const eduHtml = (cv.education || [])
    .map((ed) => {
      const degreeLine = [
        pick(ed.degree, lang),
        ed.gpa ? `${t.gpa}: ${ed.gpa}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      const notes = pick(ed.notes, lang);
      return `
        <article class="entry entry--tight">
          <div class="entry-head">
            <h3 class="entry-title">${esc(ed.institution)}</h3>
            <span class="entry-period">${esc(pick(ed.period, lang))}</span>
          </div>
          <div class="entry-sub"><span>${esc(degreeLine)}</span></div>
          ${notes ? `<p class="entry-note">${esc(notes)}</p>` : ''}
        </article>`;
    })
    .join('\n');

  const certsHtml = (cv.certifications || [])
    .map((c) => {
      const meta = [c.issuer, c.credentialId ? `ID: ${c.credentialId}` : '']
        .filter(Boolean)
        .join(' · ');
      return `
        <li class="cert-row">
          <span class="cert-main"><strong>${esc(pick(c.title, lang))}</strong> — ${esc(meta)}</span>
          <span class="cert-date">${esc(c.date)}</span>
        </li>`;
    })
    .join('\n');

  const photoBlock =
    variant === 'photo'
      ? photoDataUri
        ? `<div class="photo-box"><img src="${esc(photoDataUri)}" alt="${esc(cv.fullName)}" /></div>`
        : `<div class="photo-box photo-box--empty"><span>${esc(t.photoPlaceholder).replace('\n', '<br />')}</span></div>`
      : '';

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${esc(cv.fullName)} — CV (${lang.toUpperCase()})</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      background: #ffffff;
      color: #111827;
      font-family: 'Segoe UI', 'Inter', Arial, Helvetica, sans-serif;
      font-size: 8.5pt;
      line-height: 1.36;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    a { color: #0f4ec4; text-decoration: none; }
    .page {
      width: 210mm;
      min-height: 297mm;
      padding: 11.5mm 14.5mm 10.5mm;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding-bottom: 8px;
      border-bottom: 2px solid #0f4ec4;
    }
    .header--ats {
      display: block;
      text-align: left;
    }
    .header-main { min-width: 0; flex: 1; }
    .name {
      font-size: 20pt;
      font-weight: 800;
      letter-spacing: 0.015em;
      color: #050b1a;
      line-height: 1.08;
      text-transform: uppercase;
    }
    .headline {
      margin-top: 2px;
      font-size: 9.8pt;
      font-weight: 600;
      color: #0f4ec4;
    }
    .contacts {
      margin-top: 5px;
      font-size: 7.9pt;
      color: #374151;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px 6px;
    }
    .contacts > :not(:last-child)::after {
      content: '•';
      margin-left: 6px;
      color: #9ca3af;
    }
    .photo-box {
      width: 26mm;
      height: 33mm;
      flex-shrink: 0;
      border-radius: 5px;
      overflow: hidden;
      border: 1.2px solid #cbd5e1;
      background: #f8fafc;
    }
    .photo-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
    .photo-box--empty {
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      border-style: dashed;
      border-color: #94a3b8;
      color: #64748b;
      font-size: 6.8pt;
      line-height: 1.3;
      padding: 4px;
    }
    .section { display: flex; flex-direction: column; gap: 4.5px; }
    .section-title {
      font-size: 9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0f4ec4;
      padding-bottom: 2px;
      border-bottom: 1px solid #cbd5e1;
    }
    .summary { color: #1f2937; text-align: left; }
    .skills { display: flex; flex-direction: column; gap: 2.2px; }
    .skill-row { color: #1f2937; }
    .skill-row strong { color: #050b1a; }
    .entry { display: flex; flex-direction: column; gap: 1.8px; margin-bottom: 3px; }
    .entry:last-child { margin-bottom: 0; }
    .entry--tight { margin-bottom: 2px; }
    .entry-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }
    .entry-title {
      font-size: 9.2pt;
      font-weight: 700;
      color: #050b1a;
    }
    .entry-period {
      font-size: 7.9pt;
      font-weight: 600;
      color: #4b5563;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .entry-sub {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      font-size: 8.1pt;
      font-weight: 600;
      color: #374151;
    }
    .entry-link {
      font-size: 7.7pt;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .entry-note {
      font-size: 8pt;
      color: #4b5563;
      margin-top: 0.5px;
    }
    .bullets {
      margin-left: 14px;
      margin-top: 1.5px;
      display: flex;
      flex-direction: column;
      gap: 1.5px;
    }
    .bullets li { color: #1f2937; }
    .certs {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 2.4px;
    }
    .cert-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      font-size: 8.15pt;
      color: #1f2937;
    }
    .cert-main strong { color: #050b1a; }
    .cert-date {
      font-size: 7.8pt;
      color: #4b5563;
      white-space: nowrap;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <main class="page">
    <header class="header${variant === 'ats' ? ' header--ats' : ''}">
      <div class="header-main">
        <h1 class="name">${esc(cv.fullName)}</h1>
        <p class="headline">${esc(pick(cv.headline, lang))}</p>
        <div class="contacts">${contactParts.join('')}</div>
      </div>
      ${photoBlock}
    </header>

    <section class="section">
      <h2 class="section-title">${esc(t.summary)}</h2>
      <p class="summary">${esc(pick(cv.summary, lang))}</p>
    </section>

    <section class="section">
      <h2 class="section-title">${esc(t.skills)}</h2>
      <div class="skills">${skillsHtml}</div>
    </section>

    <section class="section">
      <h2 class="section-title">${esc(t.projects)}</h2>
      ${projectsHtml}
    </section>

    <section class="section">
      <h2 class="section-title">${esc(t.experience)}</h2>
      ${expHtml}
    </section>

    <section class="section">
      <h2 class="section-title">${esc(t.education)}</h2>
      ${eduHtml}
    </section>

    <section class="section">
      <h2 class="section-title">${esc(t.certifications)}</h2>
      <ul class="certs">${certsHtml}</ul>
    </section>
  </main>
</body>
</html>`;
}
