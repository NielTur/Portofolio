# Blue Persona Developer Portfolio

A static React + TypeScript + Vite developer portfolio combining a **Ryo Yamada blue editorial landing hero** with **Persona 3 Reload & Persona 5 blue graphic UI** across all sections, bilingual **EN / ID** support, and live **GitHub API** integration with graceful local fallback.

> **Bahasa Indonesia**: Portofolio developer statis berbasis React + TypeScript + Vite yang memadukan **hero editorial biru ala Ryo Yamada** dengan **UI grafis biru Persona 3 Reload & Persona 5**, dukungan dwibahasa **EN / ID**, serta integrasi **GitHub API** langsung dengan data cadangan lokal yang rapi.

---

## Sections Included / Bagian Utama

1. **Hero (`#hero`)** — White-and-royal-blue Ryo Yamada editorial landing poster with custom SVG artwork (or your own portrait image) and floating cards.
2. **Bio (`#bio`)** — Persona 3 Reload status sheet with 5-axis SVG social stats radar chart and career timeline.
3. **Tech Stack (`#stack`)** — Interactive Persona `SKILL / EQUIP` matrix with category filters (`Frontend`, `Backend`, `Tools`, `Design`).
4. **GitHub Push Activity (`#activity`)** — Persona 3 Reload calendar view synced to live GitHub push events, with an inline username switcher and automatic fallback.
5. **GitHub Projects (`#projects`)** — Live GitHub repositories showcase with dynamic language filters and featured S-Rank cards.
6. **Certificates (`#certificates`)** — Filterable credentials gallery with detail inspection modal and verification links.
7. **Social Links / Sosmed (`#social`)** — Persona Social Link Arcana cards with direct links and one-click copy actions.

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

All personal content is centralized in a single file: **`src/data/portfolio.config.ts`**.

| Field in `portfolio.config.ts` | Description (EN) | Keterangan (ID) |
| --- | --- | --- |
| `githubUsername` | Replace `'your-github-username'` with your real public GitHub handle to fetch live push logs & repos. | Ganti `'your-github-username'` dengan username GitHub publik Anda untuk mengambil push log & repo secara langsung. |
| `hero` | Edit title, creator badge, Japanese tagline, giant backdrop word, floating card bio, or set `portraitImage: '/portrait.png'` (placed in `public/`). | Ubah judul, badge pembuat, tagline Jepang, teks latar raksasa, deskripsi kartu, atau isi `portraitImage: '/portrait.png'` (simpan di folder `public/`). |
| `bio` | Update codename, name, role, location, availability, bilingual paragraphs, Persona 5-axis stats, and journey milestones. | Perbarui codename, nama, peran, lokasi, status ketersediaan, paragraf EN/ID, statistik Persona 5-sumbu, dan riwayat karier. |
| `skills` | Add or edit Tech Stack skills across `frontend`, `backend`, `tools`, and `design`. | Tambah atau ubah daftar Tech Stack pada kategori `frontend`, `backend`, `tools`, dan `design`. |
| `certificates` | Manage certificates, issuers, credential IDs, and verification URLs. | Kelola sertifikat, penerbit, ID kredensial, dan tautan verifikasi. |
| `socials` | Customize Social Media / Sosmed links, Persona Arcana labels, handles, URLs, and optional `copyValue`. | Sesuaikan tautan Sosmed, label Arcana Persona, handle, URL, serta `copyValue` opsional. |
| `fallbackGithubActivity` & `fallbackGithubProjects` | Shown automatically when using the placeholder username, offline, or when GitHub's unauthenticated API rate limit is reached. | Ditampilkan otomatis saat masih memakai username placeholder, offline, atau saat batas rate limit GitHub API tercapai. |

---

## Deployment / Cara Deploy

Because `vite.config.ts` defaults to `base: './'`, the static `dist/` bundle works out of the box on both root domains and repository subpaths.

### Option 1: Vercel (Recommended / Direkomendasikan)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects `vercel.json` (`vite` framework, `npm run build`, output `dist`) and deploys on every push.

### Option 2: GitHub Pages

1. Push this repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually under **Actions → Deploy Portfolio to GitHub Pages**). `.github/workflows/deploy.yml` builds and publishes `./dist` automatically.
