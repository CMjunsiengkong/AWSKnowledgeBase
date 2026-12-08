import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Everything (JS, CSS, icons, libraries) is inlined into one index.html,
// so the page works from file:// with no server and no network.
export default defineConfig({
  root: 'src',
  envDir: '..', // read .env files from site/, not src/
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 10_000,
  },
});
