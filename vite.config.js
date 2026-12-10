import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is the URL path the app is served from: "/" locally, "/<repo>/" on GitHub Pages
// (set by .github/workflows/deploy.yml).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  resolve: {
    alias: [{ find: /^src\/(.*)/, replacement: path.resolve(process.cwd(), 'src/$1') }],
  },
  server: { port: 3030 },
});
