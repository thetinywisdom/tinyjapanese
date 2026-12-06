/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const isPreview = process.env.VITE_PREVIEW === '1'

export default defineConfig({
  base: '/tinyjapanese/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: isPreview,
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Tiny Japanese',
        short_name: 'Tiny Japanese',
        description: 'Learn Japanese from zero to N1, at your own pace.',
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
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
