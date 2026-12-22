import { defineConfig } from '@playwright/test'
import { config } from 'dotenv'

// The browser tests use the test database, which they empty and refill
config({ path: '.env.test', quiet: true })

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '*.spec.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:3100' },
  webServer: {
    command: 'tsx tests/e2e/seed.ts && node dist/server.js',
    url: 'http://localhost:3100/robots.txt',
    env: { PORT: '3100' },
    reuseExistingServer: false,
  },
})
