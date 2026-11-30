import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5179',
    channel: 'chrome',
    headless: true,
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'npm run start --prefix server',
      url: 'http://localhost:5055/api/v1/health',
      env: {
        PORT: '5055',
        CLIENT_URL: 'http://localhost:5179',
        SERVER_URL: 'http://localhost:5055',
      },
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: 'npm run dev --prefix client -- --port 5179 --strictPort',
      url: 'http://localhost:5179',
      env: {
        VITE_PROXY_TARGET: 'http://localhost:5055',
        VITE_SITE_URL: 'http://localhost:5179',
      },
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
