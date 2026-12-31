import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    define: {
      'import.meta.env.DB_URL': JSON.stringify(env.DB_URL ?? ''),
      'import.meta.env.DB_API_KEY': JSON.stringify(env.DB_API_KEY ?? ''),
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.svg',
          'apple-touch-icon.png',
          'kiosk.jpg',
          'icon-192.png',
          'icon-512.png',
        ],
        manifest: {
          name: 'Brisa Mar',
          short_name: 'Brisa Mar',
          description: 'Pedidos, mesas e cardápio do Brisa Mar',
          theme_color: '#12324d',
          background_color: '#0d2133',
          display: 'standalone',
          orientation: 'portrait',
          lang: 'pt-BR',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff2}'],
        },
      }),
    ],
    server: {
      host: true,
    },
    preview: {
      host: true,
    },
  }
})
