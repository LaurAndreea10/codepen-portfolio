import { defineConfig, devices } from '@playwright/test';

// Local: un server static pornit automat. Live: BASE_URL=https://laurandreea10.github.io/codepen-portfolio/
const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173/';
const isLocal = !process.env.BASE_URL;
// Doar pentru medii cu un Chromium deja instalat în altă parte (altfel lasă gol).
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'ro-RO',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'web', testDir: './tests/web', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testDir: './tests/web', grep: /@mobile/, use: { ...devices['Pixel 7'] } },
    { name: 'api', testDir: './tests/api' },
  ],
  webServer: isLocal
    ? { command: 'node scripts/serve.mjs', url: 'http://127.0.0.1:4173/projects.json', reuseExistingServer: !process.env.CI }
    : undefined,
});
