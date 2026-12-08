import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// host: true -> listen on all interfaces so phones/tablets on the same Wi-Fi can open it
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  build: { chunkSizeWarningLimit: 3000 },
});
