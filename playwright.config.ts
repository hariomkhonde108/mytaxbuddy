import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:4321', ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: { command: JSON.stringify(process.execPath) + " node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4321", url: 'http://127.0.0.1:4321', reuseExistingServer: !process.env.CI }
});

