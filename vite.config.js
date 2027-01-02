import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'icon-512-maskable.png'
      ],
      workbox: {
        globIgnores: ['**/node_modules/**/*', 'sw.js', 'workbox-*.js', 'town/**'],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallbackDenylist: [/^\/api\//, /^\/town(\/|$)/]
      },
      manifest: {
        name: '六境雲林・雲林堅果證',
        short_name: '六境雲林',
        description: '六境雲林，選一境走進去。涵蓋 20 鄉鎮市文化徑、行動任務與電子兌換券。',
        theme_color: '#085A53',
        background_color: '#F5F7F6',
        display: 'standalone',
        lang: 'zh-Hant',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ]
});
