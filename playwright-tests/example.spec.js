// example.spec.js
// Basic Playwright test to verify app loads in all browsers

const { test, expect } = require('@playwright/test');

test('homepage loads', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page).toHaveTitle(/React App/i);
});
