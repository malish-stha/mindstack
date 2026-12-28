import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  use: {baseURL: 'http://localhost:4173'},
  webServer: {command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173},
  projects: [
    // The iPhone's 956 px height minus its top and bottom safe areas, which Chromium does not simulate.
    {name: 'iphone', use: {viewport: {width: 440, height: 860}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}},
    {name: 'desktop', use: {viewport: {width: 1280, height: 800}}},
  ],
});
