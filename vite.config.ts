import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Use './' by default so relative asset paths work seamlessly on both
// Vercel root deployments and GitHub Pages repository subpaths.
// Override with VITE_BASE_PATH if a custom absolute base path is needed.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    base: env.VITE_BASE_PATH || './',
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
