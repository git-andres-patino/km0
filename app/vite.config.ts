import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  server: { host: true, port: 5173, fs: { allow: ['..'] } }, // '..' para leer privado/datos/ (repo privado)
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'km0 · Kilómetro Cero',
        short_name: 'km0',
        description: 'Tu mapa personal de lugares',
        lang: 'es',
        theme_color: '#1B2140',
        background_color: '#F1F2EE',
        display: 'standalone',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
});
