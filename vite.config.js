import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [{ find: /^src\/(.*)/, replacement: path.resolve(process.cwd(), 'src/$1') }],
  },
  server: { port: 3030 },
});
