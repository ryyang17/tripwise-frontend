
// Playwright config for cross-browser E2E with CI-friendly defaults

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  testDir: './playwright-tests',
  // Generate an HTML report; artifacts (traces/videos/screenshots) go to outputDir
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }]],
  outputDir: 'test-results',
  // Base settings for all projects
  use: {
    // Use CI BASE_URL when provided; fall back to local dev server
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  timeout: 90000, // Increased global timeout for slower CI environments
  // Auto-start dev server only if not in CI and BASE_URL not provided
  webServer: (process.env.CI || process.env.BASE_URL) ? undefined : {
    command: 'npm run start',
    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 120000, // Allow more time for server startup
  },
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium' } },
    { name: 'Firefox', use: { browserName: 'firefox' } },
    { name: 'WebKit', use: { browserName: 'webkit' } },
    // Note: Edge channel requires Edge to be installed on the runner; omitted for Docker CI image
  ],
};

module.exports = config;
