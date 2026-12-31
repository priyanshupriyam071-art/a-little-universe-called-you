import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Project-site path on GitHub Pages: https://priyanshupriyam071-art.github.io/a-little-universe-called-you/
  // Change this if you deploy to a custom domain or a differently named repository.
  base: '/a-little-universe-called-you/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1100,
  },
});
