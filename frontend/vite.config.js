import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Lets the frontend call "/api/..." during development
      // without worrying about CORS or hard-coded ports.
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
