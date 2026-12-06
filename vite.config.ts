import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE vaut "/codenames-poudlard-duet/" sur GitHub Pages, "/" ailleurs (Docker, dev)
const base = process.env.BASE ?? '/';

export default defineConfig({
  base,
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Codenames · Poudlard Duet',
        short_name: 'Poudlard Duet',
        description: 'Cartes plan Duet pour Codenames Back to Hogwarts',
        lang: 'fr',
        theme_color: '#121115',
        background_color: '#121115',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
});
