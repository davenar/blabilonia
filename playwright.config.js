import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/app',
  fullyParallel: true,
  workers: 6,
  timeout: 20000,
  reporter: 'dot',
  use: { baseURL: 'http://localhost:4173' },
  webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4173/', reuseExistingServer: true },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
  ],
});
