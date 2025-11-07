// navigation.spec.js
// Navigation and Routing Tests

const { test, expect } = require('@playwright/test');

test.describe('Navigation Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Main navigation links work', async ({ page }) => {
    // Test navigation to trips page
    await page.click('text=View My Trips');
    await expect(page).toHaveURL(/.*trips.*/);
    
    // Go back to home
    await page.goto('/');
    
    // Test navigation to create trip
    await page.click('text=Plan a Trip');
    await expect(page).toHaveURL(/.*trips\/create.*/);
  });

  test('Secondary navigation works', async ({ page }) => {
    // Test profile navigation
    await page.click('text=My Profile');
    await expect(page).toHaveURL(/.*profile.*/);
    
    // Test budget overview
    await page.goto('/');
    await page.click('text=Budget Overview');
    await expect(page).toHaveURL(/.*budget\/overview.*/);
    
    // Test categories navigation
    await page.goto('/');
    await page.click('text=Expense Categories');
    await expect(page).toHaveURL(/.*categories.*/);
  });

  test('Browser back and forward buttons work', async ({ page }) => {
    // Navigate to a different page
    await page.click('text=View My Trips');
    await expect(page).toHaveURL(/.*trips.*/);
    
    // Use browser back
    await page.goBack();
    await expect(page).toHaveURL('/');
    
    // Use browser forward
    await page.goForward();
    await expect(page).toHaveURL(/.*trips.*/);
  });

  test('Direct URL access works', async ({ page }) => {
    const routes = [
      '/',
      '/trips',
      '/trips/create',
      '/profile',
      '/budget/overview',
      '/categories'
    ];
    
    for (const route of routes) {
      await page.goto(route);
      // Should not show 404 or error messages
      await expect(page.locator('text=/404|not found|error/i')).toHaveCount(0);
      // Page should have content
      await expect(page.locator('body')).not.toBeEmpty();
    }
  });

  test('Invalid routes show proper handling', async ({ page }) => {
    await page.goto('/non-existent-route-12345');
    
    // Should either show 404 or redirect to valid page
    const is404 = await page.locator('text=/404|not found/i').count() > 0;
    const isRedirected = page.url() !== '/non-existent-route-12345';
    
    expect(is404 || isRedirected).toBe(true);
  });

  test('Nested route navigation works', async ({ page }) => {
    // Navigate to trips and try create button if present
    await page.goto('/trips/create');
    
    // Should navigate to a create page
    await expect(page).toHaveURL(/.*create.*/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Navigation maintains state correctly', async ({ page }) => {
    // Navigate to trips page
    await page.goto('/trips');
    await page.waitForLoadState('networkidle');
    
    // Navigate to create page
    await page.goto('/trips/create');
    
    // Go back to trips - should maintain previous state
    await page.goBack();
    await expect(page).toHaveURL(/.*trips.*/);
    
    // Page should still be functional
    await expect(page.locator('body')).toBeVisible();
  });

  test('URL parameters are handled correctly', async ({ page }) => {
    // Test with URL parameters (common in trip/expense editing)
    await page.goto('/trips/create?test=param');
    await expect(page.locator('body')).toBeVisible();
    
    // Parameters shouldn't break the page
    await expect(page.locator('text=/error/i')).toHaveCount(0);
  });

  test('Hash navigation works if implemented', async ({ page }) => {
    // Test hash-based navigation if present
    await page.goto('/#section');
    await expect(page.locator('body')).toBeVisible();
    
    // Should not cause errors
    const errors = await page.locator('text=/error|failed/i').count();
    expect(errors).toBe(0);
  });
});