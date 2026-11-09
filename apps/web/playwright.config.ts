import { defineConfig, devices } from '@playwright/test'

const WEB_PORT = 5173
const API_PORT = 4009
const API_URL = `http://localhost:${API_PORT}`
const TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5436/translation_hub_test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter api run db:test:up && pnpm --filter api run db:test:migrate && pnpm --filter api run start:dev',
      cwd: '../..',
      url: `${API_URL}/api`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        DATABASE_URL: TEST_DATABASE_URL,
        PORT: String(API_PORT),
      },
    },
    {
      command: 'pnpm dev',
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_URL: API_URL,
      },
    },
  ],
})
