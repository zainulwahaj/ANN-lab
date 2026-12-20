import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,                // the journeys share one seeded database
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3001',
    trace: 'on-first-retry',
    // optional: point at a pre-installed Chromium (PW_CHROMIUM=/path/to/chrome)
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  webServer: {
    command: 'npm run build && npm start -- -p 3001',
    url: 'http://localhost:3001',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
