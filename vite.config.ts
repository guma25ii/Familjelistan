import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Gör appen till en PWA: skapar manifest.webmanifest (namn, ikoner, färger)
    // och en service worker som sparar appens filer så att den startar snabbt
    // och kan installeras på hemskärmen.
    VitePWA({
      registerType: 'autoUpdate', // ny version laddas in automatiskt efter en deploy
      includeAssets: ['favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Familjelistan',
        short_name: 'Familjelistan',
        description: 'Familjens inköpslistor, att göra-listor och projekt.',
        lang: 'sv',
        start_url: '/',
        display: 'standalone', // öppnas som en egen app, utan webbläsarens adressfält
        background_color: '#fffaf3',
        theme_color: '#5b3fd6',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          // "maskable": telefonen får beskära ikonen till sin egen form (rund, rundad fyrkant...)
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Spara bara appens egna filer. Data från Supabase hämtas alltid färskt
        // (ingen offline-redigering i version 1).
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        navigateFallback: '/index.html',
      },
    }),
  ],
})
