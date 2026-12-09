import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8791',
    browserName: 'chromium',
    launchOptions: process.env.VPM_CHROMIUM ? { executablePath: process.env.VPM_CHROMIUM } : {},
  },
  webServer: {
    command: 'wrangler pages dev dist --ip 127.0.0.1 --port 8791 --compatibility-date 2025-03-26',
    url: 'http://127.0.0.1:8791/api/mcp',
    reuseExistingServer: false,
    env: { WRANGLER_SEND_METRICS: 'false', CI: 'true' },
    timeout: 45000,
  },
});
