// example.spec.js
// Basic Playwright test to verify app loads in all browsers

const { test, expect, devices } = require('@playwright/test');


test('homepage loads (desktop)', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page).toHaveTitle(/React App/i);
});

test.use({ ...devices['iPhone 12'] });
test('homepage loads (mobile iPhone 12)', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page).toHaveTitle(/React App/i);
  // Check viewport width is mobile size
  const viewport = await page.viewportSize();
  expect(viewport.width).toBeLessThanOrEqual(500);
});
