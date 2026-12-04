import {defineConfig} from '@playwright/test';

const channel = process.env.PLAYWRIGHT_CHANNEL;
const baseURL = process.env.PLAYWRIGHT_URL || 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  use: {baseURL, ...(channel ? {channel} : {}), trace: 'retain-on-failure', screenshot: 'only-on-failure'},
  webServer: {command: 'npm run preview', url: baseURL, reuseExistingServer: true},
});
