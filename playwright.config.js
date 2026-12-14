import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './configs/environment.js';

export default defineConfig({
  testDir: './tests',
  workers: Number(process.env.E2E_WORKERS || 1),
  fullyParallel: true,
  retries: 0,
  forbidOnly: Boolean(process.env.CI),
  timeout: 120_000,
  expect: { timeout: 20_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    proxy: process.env.E2E_PROXY ? { server: process.env.E2E_PROXY } : undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
