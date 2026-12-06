import { defineConfig, devices } from '@playwright/test'

/**
 * E2E testlar. Brauzer yuklab olinmaydi: kompyuterdagi Microsoft Edge ishlatiladi
 * (boshqasini PW_CHANNEL=chrome bilan tanlash mumkin).
 * Avval: docker compose up -d && npm run seed
 */
const channel = process.env.PW_CHANNEL || 'msedge'
const baseURL = process.env.BASE_URL || 'http://localhost:3000'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } }, grepInvert: /@mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel, viewport: { width: 390, height: 844 } }, grep: /@mobile/ },
  ],
  webServer: {
    command: 'npm run dev',
    reuseExistingServer: true,
    url: baseURL,
    timeout: 180_000,
  },
})
