// test-suite-overview.spec.js
// Main test suite that imports and runs all organized test categories

const { test, expect } = require('@playwright/test');

test.describe('TripWise Application - Complete Test Suite', () => {

  test('System health check', async ({ page }) => {
    // Basic smoke test to ensure app is running
    await page.goto('/');
    await expect(page).toHaveTitle(/React App/i);
    await expect(page.locator('body')).toBeVisible();
    console.log('✓ System health check passed');
  });

  test('Critical user paths work', async ({ page }) => {
    // Test the most important user journey
    await page.goto('/');
    await expect(page.locator('text=Welcome to Your Trip Planner')).toBeVisible();
    
    // Navigate to trips
    await page.click('text=View My Trips');
    await expect(page).toHaveURL(/.*trips.*/);
    
    // Navigate to create trip
    await page.goto('/trips/create');
    await expect(page.locator('input[placeholder*="trip name"]')).toBeVisible();
    
    console.log('✓ Critical user paths verified');
  });
});

// This file serves as a quick smoke test and overview
// For detailed testing, run the individual test files:
// - ui-validation.spec.js     - UI elements and visual tests
// - navigation.spec.js        - Route and navigation tests  
// - api-communication.spec.js - API and network tests
// - browser-environment.spec.js - Cross-browser and environment tests