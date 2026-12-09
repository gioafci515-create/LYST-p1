import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // one full guest flow is ~55s, most of it deliberate reveal waits — 60s
  // left no headroom and the odd slower run timed out near the end
  timeout: 90_000,
  retries: 0,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
  },
  webServer: {
    command: 'npm run preview',
    port: 4173,
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
