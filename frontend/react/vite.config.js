import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:5000',
      '/confession': 'http://localhost:5000',
      '/stats': 'http://localhost:5000',
      '/my-recent-confessions': 'http://localhost:5000',
      '/hot-topics': 'http://localhost:5000',
      '/campus-mood': 'http://localhost:5000',
    }
  }
});