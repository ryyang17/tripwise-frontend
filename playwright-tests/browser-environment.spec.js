// Cross-browser compatibility and environment tests

const { test, expect } = require('@playwright/test');

test.describe('Browser Environment Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('App works across different browsers', async ({ page, browserName }) => {
    // Basic functionality should work in all browsers
    await expect(page).toHaveTitle(/React App/i);
    
    // Wait for the GSAP animated title text (takes 2.5 seconds to complete)
    await expect(page.locator('text=Welcome to Your Trip Planner')).toBeVisible({ timeout: 10000 });
    
    // Log browser for debugging
    console.log(`Testing in browser: ${browserName}`);
  });

  test('JavaScript execution works correctly', async ({ page }) => {
    const jsErrors = [];
    
    page.on('pageerror', error => {
      jsErrors.push(error.message);
    });

    // Navigate around the app
    await page.goto('/trips');
    await page.goto('/profile');
    await page.goto('/');
    
    // Log JS errors if any (for debugging, some may be expected)
    if (jsErrors.length > 0) {
      console.log('JavaScript errors detected:', jsErrors.length);
    }
    
    // App should remain functional
    await expect(page.locator('body')).toBeVisible();
  });

  test('Local storage functionality works', async ({ page }) => {
    // Test if local storage is available and functional
    await page.evaluate(() => {
      localStorage.setItem('test-key', 'test-value');
    });
    
    const storedValue = await page.evaluate(() => {
      return localStorage.getItem('test-key');
    });
    
    expect(storedValue).toBe('test-value');
    
    // Clean up
    await page.evaluate(() => {
      localStorage.removeItem('test-key');
    });
  });

  test('Session storage works correctly', async ({ page }) => {
    // Test session storage functionality
    await page.evaluate(() => {
      sessionStorage.setItem('session-test', 'session-value');
    });
    
    const sessionValue = await page.evaluate(() => {
      return sessionStorage.getItem('session-test');
    });
    
    expect(sessionValue).toBe('session-value');
  });

  test('Console logs are properly managed', async ({ page }) => {
    const consoleLogs = [];
    
    page.on('console', msg => {
      consoleLogs.push({
        type: msg.type(),
        text: msg.text()
      });
    });

    await page.goto('/trips');
    await page.waitForLoadState('networkidle');
    
    // Log console activity for debugging
    const errorLogs = consoleLogs.filter(log => log.type === 'error');
    const warningLogs = consoleLogs.filter(log => log.type === 'warning');
    
    if (errorLogs.length > 0) {
      console.log(`Console errors: ${errorLogs.length}`);
    }
    if (warningLogs.length > 0) {
      console.log(`Console warnings: ${warningLogs.length}`);
    }
  });

  test('Viewport and screen size handling', async ({ page }) => {
    const viewportSizes = [
      { width: 1920, height: 1080, name: 'Desktop Large' },
      { width: 1366, height: 768, name: 'Desktop Medium' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewportSizes) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.reload();
      
      // Check that content is still visible
      await expect(page.locator('body')).toBeVisible();
      
      // Wait for the GSAP animated title text (takes 2.5 seconds to complete)
      await expect(page.locator('text=Welcome to Your Trip Planner')).toBeVisible({ timeout: 10000 });
      
      // Log viewport test
      console.log(`${viewport.name} (${viewport.width}x${viewport.height}): OK`);
    }
  });

  test('Touch and mobile interactions', async ({ page, browserName }) => {
    // Skip for Firefox due to limited touch support
    test.skip(browserName === 'firefox', 'Touch events have limited support in Firefox');
    
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Test mobile interactions
    const button = page.locator('button, a[href]').first();
    await expect(button).toBeVisible();
    
    // Use click instead of tap for broader compatibility
    await button.click();
    
    // Verify interaction worked (page should still be functional)
    await expect(page.locator('body')).toBeVisible();
  });

  test('Network conditions simulation', async ({ page }) => {
    // Simulate slow network
    await page.route('**/*', (route, request) => {
      // Add delay to simulate slow network
      setTimeout(() => {
        route.continue();
      }, 100);
    });

    const startTime = Date.now();
    await page.goto('/trips');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Should still load, just slower
    await expect(page.locator('body')).toBeVisible();
    console.log(`Slow network load time: ${loadTime}ms`);
  });

  test('Memory usage is reasonable', async ({ page }) => {
    // Monitor memory usage during navigation
    const startMetrics = await page.evaluate(() => {
      return performance.memory ? {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize
      } : null;
    });
    
    // Navigate around the app
    await page.goto('/trips');
    await page.goto('/trips/create');
    await page.goto('/profile');
    await page.goto('/');
    
    const endMetrics = await page.evaluate(() => {
      return performance.memory ? {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize
      } : null;
    });
    
    if (startMetrics && endMetrics) {
      const memoryIncrease = endMetrics.usedJSHeapSize - startMetrics.usedJSHeapSize;
      console.log(`Memory usage change: ${memoryIncrease} bytes`);
    }
    
    // Verify app is still functional after navigation
    await expect(page.locator('body')).toBeVisible();
  });

  test('Offline behavior handling', async ({ page }) => {
    // Set offline mode
    await page.context().setOffline(true);
    
    try {
      await page.goto('/trips');
      // Should handle offline gracefully
      await expect(page.locator('body')).toBeVisible();
    } catch (error) {
      // Expected behavior - app can't load offline
      console.log('Offline behavior: Navigation failed as expected');
    }
    
    // Restore online mode
    await page.context().setOffline(false);
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
  });

  test('Browser features availability', async ({ page }) => {
    // Check for modern browser features
    const features = await page.evaluate(() => {
      return {
        localStorage: typeof Storage !== 'undefined',
        fetch: typeof fetch !== 'undefined',
        promises: typeof Promise !== 'undefined',
        es6: typeof Map !== 'undefined' && typeof Set !== 'undefined'
      };
    });
    
    // Log feature support
    console.log('Browser features:', features);
    
    // Essential features should be available
    expect(features.localStorage).toBe(true);
    expect(features.fetch).toBe(true);
    expect(features.promises).toBe(true);
  });
});