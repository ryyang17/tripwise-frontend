// example.spec.js
// Basic Playwright test to verify app loads in all browsers

const { test, expect, devices } = require('@playwright/test');

test('homepage loads (desktop)', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/React App/i);
});

// Mobile test - only run on Chromium due to device emulation limitations
test('homepage loads (mobile iPhone 12)', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Device emulation only works reliably in Chromium');
  
  // Use mobile viewport for this test
  await page.setViewportSize(devices['iPhone 12'].viewport);
  await page.goto('/');
  await expect(page).toHaveTitle(/React App/i);
  // Check viewport width is mobile size
  const viewport = await page.viewportSize();
  expect(viewport.width).toBeLessThanOrEqual(500);
});
