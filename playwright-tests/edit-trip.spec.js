const { test, expect } = require('@playwright/test');

test.describe('TC-UC1-05 Trip bewerken - volledige edit flow', () => {

  test('should edit a trip and show updated values in overview', async ({ page }) => {
    // Navigate to trips overview
    await page.goto('/trips');
    await page.waitForLoadState('networkidle');

    // Ensure there's at least one trip; if none, create one via UI
    const tripCards = page.locator('[data-trip-id]');
    if (await tripCards.count() === 0) {
      const baseName = `E2E Edit Trip ${Date.now()}`;
      await page.goto('/trips/create');
      await page.waitForLoadState('networkidle');

      await page.locator('input[placeholder="Enter your trip name"]').fill(baseName);
      await page.locator('input[placeholder="Enter destination"]').fill('Testville');

      // Fill dates (use today and a date +3 days)
      const today = new Date();
      const start = today.toISOString().slice(0,10);
      const endDate = new Date(today.getTime() + 3*24*60*60*1000).toISOString().slice(0,10);
      const dateInputs = page.locator('input[type="date"]');
      await dateInputs.first().fill(start);
      await dateInputs.nth(1).fill(endDate);

      await page.locator('textarea[placeholder="Enter trip description"]').fill('Initial description');

      // Submit create
      await page.locator('button:has-text("Create Trip")').click();

      // If booking integration appears, click the finish button to go back to dashboard
      await page.waitForTimeout(500);
      const finishButton = page.locator('button:has-text("Finish and Go to Dashboard")');
      if (await finishButton.count() > 0) {
        await finishButton.click();
      } else {
        const skipBtn = page.locator('button:has-text("Finish and Go to Dashboard")');
        if (await skipBtn.count() > 0) await skipBtn.click();
      }

      // Go to trips to see the created trip
      await page.goto('/trips');
      await page.waitForLoadState('networkidle');
    }

    // Choose the first trip card to edit
    const firstCard = page.locator('[data-trip-id]').first();
    const originalName = await firstCard.locator('h3').innerText();
    const tripId = await firstCard.getAttribute('data-trip-id');

    // Click its Edit button
    await firstCard.locator('button:has-text("Edit")').click();
    await page.waitForLoadState('networkidle');

    // On the edit page: change name, destination, description and select a different transportation
    const newName = originalName + ' (edited)';
    const textInputs = page.locator('input[type="text"]');
    await textInputs.first().fill(newName);
    await textInputs.nth(1).fill('Editedville');

    const textarea = page.locator('textarea');
    if (await textarea.count() > 0) {
      await textarea.fill('Updated via E2E test');
    }

    // Choose a transportation option (click the first transportation button that's not selected)
    const transportButtons = page.locator('button:has-text("Plane"), button:has-text("Car"), button:has-text("Bus"), button:has-text("Train")');
    if (await transportButtons.count() > 0) {
      await transportButtons.first().click();
    }

    // Save changes and wait for navigation or success indication
    await page.locator('button:has-text("Save Changes")').click();
    
    // Wait for navigation back to trips list
    await page.waitForURL('**/trips', { timeout: 10000 });
    
    // Additional wait for network to settle and data to refresh
    await page.waitForLoadState('networkidle');
    
    // Wait for the specific trip card to update by using the data-trip-id
    const targetCard = page.locator(`[data-trip-id="${tripId}"]`);
    
    // Wait for the card to contain the updated name with better error handling
    await expect(targetCard.locator('h3')).toHaveText(newName, { 
      timeout: 20000 
    });
    
    // Verify other updated fields
    await expect(targetCard).toContainText('Editedville', { timeout: 10000 });
  });

});
