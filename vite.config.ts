/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { thirdPartyLicences } from './licences.config.ts'

const isPreview = process.env.VITE_PREVIEW === '1'

export default defineConfig({
  base: '/tinyjapanese/',
  plugins: [
    react(),
    tailwindcss(),
    thirdPartyLicences(fileURLToPath(new URL(isPreview ? './dist-preview' : './dist', import.meta.url))),
    VitePWA({
      disable: isPreview,
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Komichi',
        short_name: 'Komichi',
        description: 'Japanese in tiny lessons, at your own pace.',
        start_url: '/tinyjapanese/',
        scope: '/tinyjapanese/',
        display: 'standalone',
        background_color: '#0a0f1b',
        theme_color: '#0a0f1b',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,json}'],
        maximumFileSizeToCacheInBytes: 3_000_000,
        navigateFallback: '/tinyjapanese/index.html',
        // The landing page is its own page, not a route of the app.
        navigateFallbackDenylist: [/^\/tinyjapanese\/landing/],
        globIgnores: ['landing/**'],
      },
    }),
  ],
  build: {
    rollupOptions: {
      // The app, and the landing page at /tinyjapanese/landing/.
      input: isPreview ? undefined : {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        landing: fileURLToPath(new URL('./landing/index.html', import.meta.url)),
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'site/**/*.test.ts'],
  },
})
