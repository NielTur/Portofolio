# Dhaniel Faturahman (Niel) — Blue Persona Portfolio

Personal developer portfolio for **Dhaniel Faturahman (Niel)** (`NielTur/Portofolio`) built with React, TypeScript, and Vite—combining a **Ryo Yamada blue editorial landing hero** with **Persona 3 Reload & Persona 5 blue graphic UI**, bilingual **ID / EN** support (defaulting to Bahasa Indonesia), and live **GitHub API** integration for `@NielTur` with clean local fallback.

> **Bahasa Indonesia**: Portofolio developer pribadi milik **Dhaniel Faturahman (Niel)** (`NielTur/Portofolio`) berbasis React, TypeScript, dan Vite yang memadukan **hero editorial biru ala Ryo Yamada** dengan **UI grafis biru Persona 3 Reload & Persona 5**, dukungan dwibahasa **ID / EN** (default Bahasa Indonesia), serta integrasi **GitHub API** langsung untuk `@NielTur` dengan cadangan lokal yang rapi.

---

## Sections Included / Bagian Utama

1. **Hero (`#hero`)** — White-and-royal-blue editorial landing poster with Dhaniel's transparent portrait (`public/images/hero-portrait.png`), giant `NIEL` typography, and floating bio card.
2. **Bio (`#bio`)** — Persona 3 Reload status sheet featuring UBSI Information Systems education, real project experience (`Inapin` & `github.com/NielTur`), motto badge, and 5-axis SVG social stats radar chart.
3. **Tech Stack (`#stack`)** — Interactive Persona `SKILL / EQUIP` matrix covering Backend (`Laravel`, `PHP`, `MySQL`), Frontend (`JavaScript`, `HTML`), and Mobile (`Dart`, `Flutter`).
4. **GitHub Push Activity (`#activity`)** — Persona 3 Reload calendar view synced to live `@NielTur` GitHub push events, with an inline username switcher and automatic fallback.
5. **GitHub Projects (`#projects`)** — Live `@NielTur` repositories showcase (`Inapin`, `jasa-rumahan`, `tokoweb`, `EA`, `Portofolio`) with dynamic language filters and direct GitHub link.
6. **Certificates (`#certificates`)** — Ready-to-populate credentials showcase with a clean coming-soon Persona state until certificates are added in config.
7. **Social Links / Sosmed (`#social`)** — Persona Social Link Arcana cards for GitHub, LinkedIn, and Instagram.

---

## Local Development / Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## Customizing Your Portfolio / Kustomisasi Data

All portfolio data lives in a single file: **`src/data/portfolio.config.ts`**.

| Field in `portfolio.config.ts` | Description (EN) | Keterangan (ID) |
| --- | --- | --- |
| `githubUsername` | Defaults to `'NielTur'` to fetch live push logs & repositories from GitHub. | Default `'NielTur'` untuk memuat push log & repositori langsung dari GitHub. |
| `email` | Leave `''` to keep email hidden, or add an address to automatically enable direct email & copy actions. | Biarkan `''` untuk menyembunyikan email, atau isi alamat email agar tombol email & salin aktif otomatis. |
| `hero` | Edit header label, handle (`Niel`), tagline, giant backdrop word (`NIEL`), card description, or swap `portraitImage` (`./images/hero-portrait.png` in `public/images/`). | Ubah label atas, handle (`Niel`), tagline, teks latar raksasa (`NIEL`), deskripsi kartu, atau ganti `portraitImage` (`./images/hero-portrait.png` di `public/images/`). |
| `bio` | Update About Me paragraphs, motto, `education` (UBSI), `journey` (Experience), highlights, and 5-axis Persona stats. | Perbarui paragraf Tentang Saya, motto, `education` (UBSI), `journey` (Pengalaman), sorotan, dan statistik Persona 5-sumbu. |
| `skills` | Manage Tech Stack items across `backend`, `frontend`, and `mobile`. | Kelola daftar Tech Stack pada kategori `backend`, `frontend`, dan `mobile`. |
| `certificates` | Add real certificates anytime—the grid, category filters, and inspection modal activate automatically. | Tambahkan sertifikat asli kapan saja—grid, filter kategori, dan modal detail akan aktif otomatis. |
| `socials` | Manage Social Link Arcana cards (GitHub, LinkedIn, Instagram, etc.). | Kelola kartu Social Link Arcana (GitHub, LinkedIn, Instagram, dll.). |
| `fallbackGithubActivity` & `fallbackGithubProjects` | Shown automatically when offline or if GitHub's unauthenticated API rate limit is reached. | Ditampilkan otomatis saat offline atau ketika batas rate limit GitHub API tercapai. |

---

## Deployment / Cara Deploy

Because `vite.config.ts` defaults to `base: './'`, the static `dist/` bundle works cleanly on both root domains (Vercel) and repository subpaths (`NielTur/Portofolio` on GitHub Pages).

### Option 1: Vercel (Recommended / Direkomendasikan)

1. Push `NielTur/Portofolio` to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically uses `vercel.json` (`vite`, `npm run build`, output `dist`) and deploys on every push.

### Option 2: GitHub Pages

1. Push to `main` on `NielTur/Portofolio`.
2. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger manually under **Actions → Deploy Portfolio to GitHub Pages**). `.github/workflows/deploy.yml` builds and publishes `./dist` automatically.
