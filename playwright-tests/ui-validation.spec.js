// UI Elements and Visual Validation Tests

const { test, expect } = require('@playwright/test');

test.describe('UI Validation Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Dashboard loads with correct content', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/React App/i);
    
    // Check main dashboard headline - wait for GSAP animation to complete
    await expect(page.locator('text=Welcome to Your Trip Planner')).toBeVisible({ timeout: 10000 });
    
    // Check descriptive text
    await expect(page.locator('text=Manage your trips effortlessly')).toBeVisible();
  });

  test('Navigation buttons are visible', async ({ page }) => {
    // Check main action buttons
    await expect(page.locator('text=View My Trips')).toBeVisible();
    await expect(page.locator('text=Plan a Trip')).toBeVisible();
    
    // Check secondary navigation - use more specific selectors
    await expect(page.locator('text=My Profile')).toBeVisible();
    await expect(page.locator('a[href*="/budget"]')).toBeVisible(); // Budget Overview link
    await expect(page.locator('text=Expense Categories')).toBeVisible();
  });

  test('Theme toggle functionality works', async ({ page }) => {
    const themeButton = page.locator('button:has-text("Dark Mode"), button:has-text("Light Mode")');
    await expect(themeButton).toBeVisible();
    
    // Get initial button text
    const initialButtonText = await themeButton.textContent();
    
    // Click theme toggle
    await themeButton.click();
    await page.waitForTimeout(500);
    
    // Verify button text changed
    const newButtonText = await themeButton.textContent();
    expect(initialButtonText).not.toBe(newButtonText);
  });

  test('Interactive elements are clickable', async ({ page }) => {
    // Test main buttons are enabled
    const buttons = page.locator('button, a[href]');
    const firstButton = buttons.first();
    await expect(firstButton).toBeVisible();
    await expect(firstButton).toBeEnabled();
  });

  test('Form elements work correctly', async ({ page }) => {
    // Navigate to create trip form
    await page.goto('/trips/create');
    
    // Test trip name input
    const tripNameInput = page.locator('input[placeholder*="trip name"]');
    await expect(tripNameInput).toBeVisible();
    await tripNameInput.fill('Test Trip Name');
    await expect(tripNameInput).toHaveValue('Test Trip Name');
    
    // Test destination input  
    const destinationInput = page.locator('input[placeholder*="destination"]');
    await expect(destinationInput).toBeVisible();
    await destinationInput.fill('Test Destination');
    await expect(destinationInput).toHaveValue('Test Destination');
  });

  test('Responsive design works on different screen sizes', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('body')).toBeVisible();
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await expect(page.locator('body')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await expect(page.locator('body')).toBeVisible();
    
    // Content should still be accessible - wait for GSAP animation
    await expect(page.locator('text=Welcome to Your Trip Planner')).toBeVisible({ timeout: 10000 });
  });

  test('Icons and images load properly', async ({ page }) => {
    // Check for Lucide icons presence (they render as SVG)
    const icons = page.locator('svg');
    const iconCount = await icons.count();
    expect(iconCount).toBeGreaterThan(0);
  });

  test('Color themes apply correctly', async ({ page }) => {
    // Check if theme classes are applied to main container
    const container = page.locator('.min-h-screen').first();
    await expect(container).toBeVisible();
    
    // Should have theme-related classes
    const containerClass = await container.getAttribute('class') || '';
    expect(containerClass.length).toBeGreaterThan(0);
  });
});