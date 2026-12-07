import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Panel se servira sa servera na /admin. Build ide u server/admin-dist.
export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  worker: { format: 'es' },
  build: { outDir: '../server/admin-dist', emptyOutDir: true },
  server: {
    port: 5173,
    // U razvoju /api i /uploads idu na backend, pa su kolacici isti "origin"
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
});
