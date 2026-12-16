import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { localAdminPlugin } from './scripts/local-admin-plugin.mjs';

// Default to '/' so root deployments (e.g. Vercel) resolve assets cleanly on
// nested SPA routes such as `/projects/inapin`. Override via `VITE_BASE_PATH`
// for subpath hosting (e.g. `/Portofolio/` on GitHub Pages).
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: command === 'serve' ? [react(), localAdminPlugin()] : [react()],
    base: env.VITE_BASE_PATH || '/',
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
