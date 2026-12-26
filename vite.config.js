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
      includeAssets: ['new-yunlin.png'],
      workbox: {
        navigateFallbackDenylist: [/^\/api\//]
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
            src: '/new-yunlin.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});
