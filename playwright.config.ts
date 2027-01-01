import { defineConfig } from '@playwright/test';

const preview = 'http://localhost:4173/damn-beavers/';
const dev = 'http://localhost:5173/damn-beavers/';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'production', use: { baseURL: preview }, testIgnore: '**/dev/**' },
    { name: 'development', use: { baseURL: dev }, testIgnore: ['**/journeys/**', '**/economy/**'] },
  ],
  webServer: [
    {
      command: (process.env.PLAYWRIGHT_PREBUILT === '1' ? '' : 'npm run build && ')
        + 'npm run preview -- --port 4173 --strictPort',
      url: preview,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      url: dev,
      reuseExistingServer: true,
    },
  ],
});
