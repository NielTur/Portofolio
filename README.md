# Dhaniel Faturahman (Niel) — Personal & Developer Portfolio

Personal and developer portfolio for **Dhaniel Faturahman (Niel)** (`NielTur/Portofolio`), deployed at **https://niel-porto.vercel.app**. Built with React 18, TypeScript, and Vite with a dark-first cobalt-and-cyan editorial design, Light/Dark and EN/ID toggles, zero-dependency History API routing, a dedicated **INAPIN** technical case study, and honest live GitHub API integration (no simulated activity or arbitrary percentages).

---

## Routes & Sections

- **`/` (Home)**
  1. **Hero (`#hero`)** — Editorial display typography (`NIEL`), custom portrait (`public/images/hero-portrait.png`), primary headline (`Information Systems Student | Aspiring Backend Developer`), and CTAs (`Explore Projects`, `Download CV`, `Contact`).
  2. **About (`#about`)** — Personal and professional overview, qualitative core focus areas, and education timeline (**UBSI — Information Systems** & **SMKN 1 Tarumajaya — TKJ**).
  3. **Skills (`#skills`)** — 10 technical skills across 4 categories (`Languages`, `Frameworks`, `Database`, `Tools`) using qualitative proficiency labels (`Practical Experience`, `Working Knowledge`, `Familiar`) linked directly to real projects.
  4. **Projects (`#projects`) & GitHub Activity (`#activity`)** — Featured **INAPIN** case study card, curated project overview (`jasa-rumahan` in development, `Portofolio` live), live GitHub repositories, and live `@NielTur` public push activity with transparent empty/unavailable states.
  5. **Experience (`#experience`)** — Chronological timeline covering **UKM Jurnalistik UBSI (Redaksi)**, **INAPIN & Software Project Development**, and **PT Bimaruna Jaya** (Administration & Documentation Internship).
  6. **Certificates (`#certificates`)** — 14 verified credentials across 5 filterable categories (`AI & LLM`, `Backend & DB`, `Copyright (HKI)`, `IT & Security`, `Seminars & Research`), 13 bundled privacy-safe documents, and privacy-safe DJKI metadata for HKI `TITIP-KRL` (`001401188`).
  7. **Contact (`#contact`)** — Direct contact channels (GitHub, LinkedIn, Email with one-click copy, Instagram).
- **`/projects/inapin` (INAPIN Case Study, lazy-loaded)** — Architecture overview, role & team breakdown, 9-table ERD schema & relationships, technical highlights, engineering reflections, and screenshot gallery slots.

---

## Local Development

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npm run build
npm run preview
```

---

## Content & Asset Updates

All portfolio content is centralized in **`src/data/portfolio.config.ts`**. Static assets resolve through `src/utils/assets.ts` (`assetUrl()` using `import.meta.env.BASE_URL`).

| Item | Location / Field | Notes |
| --- | --- | --- |
| **CV PDF** | `public/cv/Dhaniel-Faturahman-CV.pdf` + `cvUrl` in config | Leave `cvUrl: ''` until ready; the Hero CTA shows a clean "CV on Request" fallback with no broken link. |
| **INAPIN Screenshots** | `public/images/inapin/` + `inapinCaseStudy.screenshots[].imageUrl` | 8 labeled slots are ready for real local captures (`imageUrl: 'images/inapin/...'`). |
| **Certificates** | `public/certificates/` + `certificates[]` | 13 privacy-safe PDF/PNG files are bundled. Keep `HKI.pdf` private and out of Git to protect co-creators' residential addresses. |
| **Hero Portrait** | `public/images/hero-portrait.png` | Transparent portrait PNG (`818×1024`). |
| **Defaults** | `ThemeContext.tsx` / `LanguageContext.tsx` | Defaults to `dark` (`niel-portfolio-theme`) and `en` (`niel-portfolio-locale`), both toggleable and persisted in `localStorage`. |

---

## Deployment

- **Vercel (Primary — `https://niel-porto.vercel.app`)**: `vite.config.ts` defaults to `base: '/'`, and `vercel.json` rewrites non-file routes (such as `/projects/inapin`) to `/index.html` while allowing missing `.js`/`.css`/`.pdf`/`.png` files to return proper HTTP 404s.
- **GitHub Pages (Secondary)**: `.github/workflows/deploy.yml` sets `VITE_BASE_PATH: /${{ github.event.repository.name }}/` during build and generates a `dist/404.html` redirect shim restored cleanly in `index.html`.
