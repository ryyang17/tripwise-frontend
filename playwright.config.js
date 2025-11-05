
// Basic Playwright config for cross-browser testing

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium' } },
    { name: 'Firefox', use: { browserName: 'firefox' } },
  { name: 'WebKit (Safari)', use: { browserName: 'webkit' } },
  { name: 'Edge', use: { browserName: 'chromium', channel: 'msedge' } }
  ],
  testDir: './playwright-tests',
};

module.exports = config;
