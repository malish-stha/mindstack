import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 20_000,
  // The offline test turns service workers back on. Elsewhere they would hide requests from the tests.
  use: {baseURL: 'http://localhost:4173', serviceWorkers: 'block', actionTimeout: 5_000},
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    port: 4173,
    env: {ACCESS_CODE: '', GEMINI_API_KEY: ''}, // these win over .env files, so the tests never use your real settings
  },
  projects: [
    // The iPhone's 956 px height minus its top and bottom safe areas, which Chromium does not simulate.
    {name: 'iphone', use: {viewport: {width: 440, height: 860}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}},
    {name: 'desktop', use: {viewport: {width: 1280, height: 800}}},
  ],
});
