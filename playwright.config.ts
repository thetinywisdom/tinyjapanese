import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173/tinyjapanese/', trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run preview -- --port 4173 --strictPort',
      url: 'http://localhost:4173/tinyjapanese/',
      reuseExistingServer: !process.env.CI,
    },
    {
      // The landing page as the Komichi site serves it (npm run build:site).
      command: 'npx vite preview -c vite.site.config.ts --port 4174 --strictPort',
      url: 'http://localhost:4174/',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
