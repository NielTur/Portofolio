/**
 * Resolves a static asset path stored under `public/` against Vite's `BASE_URL`
 * so assets load reliably on root routes (`/`), nested SPA routes (`/projects/inapin`),
 * and subpath deployments (e.g. GitHub Pages `/Portofolio/`).
 */
export function assetUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|data:|blob:|#)/i.test(trimmed)) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = trimmed.replace(/^(\.\/|\/)+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
