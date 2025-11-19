// @ts-check
/* eslint-disable testing-library/prefer-screen-queries */
const { test, expect } = require('@playwright/test');

/**
 * Use Case 2: Day-to-Day Itinerary - E2E Tests
 * 
 * Test Coverage:
 * - TC-UC2-02: Activiteit toevoegen – valid input (E2E)
 * - TC-UC2-04: Activiteit bewerken (E2E)
 * - TC-UC2-05: Activiteit verwijderen (E2E)
 */

test.describe('Use Case 2: Day-to-Day Itinerary - E2E Tests', () => {
  let tripId;

  test.beforeEach(async ({ page }) => {
    // Navigate to trips page
    await page.goto('http://localhost:3000/trips');
    await page.waitForLoadState('networkidle');

    // Click create new trip
    const createTripButton = page.getByRole('button', { name: 'Create New Trip' });
    await createTripButton.waitFor({ timeout: 5000 });
    await createTripButton.click();
    await page.waitForLoadState('networkidle');
    
    // Fill in trip details
    await page.fill('input[placeholder*="trip name"]', 'E2E Test Trip');
    await page.fill('input[placeholder*="destination"]', 'Amsterdam, Netherlands');
    
    // Set dates - future dates
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() + 1);
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 7);
    
    const dateInputs = await page.locator('input[type="date"]').all();
    if (dateInputs.length >= 2) {
      await dateInputs[0].fill(startDate.toISOString().split('T')[0]);
      await dateInputs[1].fill(endDate.toISOString().split('T')[0]);
    }
    
    // Select transportation
    await page.click('button:has-text("Car")');
    
    // Capture trip ID from API response
    const responsePromise = page.waitForResponse(response => 
      response.url().includes('/api/trips') && response.request().method() === 'POST'
    );
    
    // Submit the form
    await page.click('button:has-text("Create Trip")');
    
    // Get trip ID
    const response = await responsePromise;
    const responseData = await response.json();
    tripId = responseData.tripId;
    
    await page.waitForLoadState('networkidle');
    
    // Navigate directly to itinerary page
    await page.goto(`http://localhost:3000/itinerary/${tripId}`);
    await page.waitForLoadState('networkidle');

    // Verify we're on the itinerary page
    await page.waitForSelector('button:has-text("Add Activity")', { timeout: 10000 });
  });

  test('TC-UC2-02: Should add a new activity with valid input and display it in the list', async ({ page }) => {
    // Click "Add Activity" button
    const addActivityButton = page.locator('button:has-text("Add Activity")');
    await addActivityButton.waitFor({ state: 'visible', timeout: 10000 });
    await addActivityButton.click();
    
    // Wait for form
    await expect(page.getByRole('heading', { name: /add activity/i })).toBeVisible({ timeout: 10000 });

    // Fill in activity details
    await page.fill('input[name="name"]', 'Visit Rijksmuseum');
    await page.fill('textarea[name="description"]', 'Explore Dutch art and history');
    
    // Set activity date
    const activityDate = new Date();
    activityDate.setDate(activityDate.getDate() + 2);
    await page.fill('input[name="date"]', activityDate.toISOString().split('T')[0]);
    
    // Set time
    await page.fill('input[name="time"]', '10:00');
    
    // Set location
    await page.fill('input[name="location"]', 'Museumstraat 1, Amsterdam');
    
    // Set estimated cost
    await page.fill('input[name="estimatedCost"]', '25');

    // Submit
    await page.click('button[type="submit"]:has-text("Add")');
    await page.waitForLoadState('networkidle');
    
    // Verify activity appears
    await expect(page.getByText('Visit Rijksmuseum')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Explore Dutch art and history')).toBeVisible();
    await expect(page.getByText('10:00')).toBeVisible();
    await expect(page.getByText('Museumstraat 1, Amsterdam')).toBeVisible();
    
    // Verify date header
    const formattedDate = activityDate.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    const dateHeader = page.locator('h3').filter({ hasText: new RegExp(formattedDate, 'i') });
    await expect(dateHeader).toBeVisible();
  });

  test('TC-UC2-04: Should edit an activity and display changes immediately', async ({ page }) => {
    // Wait for page ready
    await page.waitForSelector('button:has-text("Add Activity")', { timeout: 10000 });
    
    // Create activity to edit
    await page.click('button:has-text("Add Activity")');
    await page.waitForSelector('input[name="name"]', { timeout: 10000 });
    
    await page.fill('input[name="name"]', 'Original Activity');
    await page.fill('textarea[name="description"]', 'Original description');
    
    const activityDate = new Date();
    activityDate.setDate(activityDate.getDate() + 2);
    await page.fill('input[name="date"]', activityDate.toISOString().split('T')[0]);
    await page.fill('input[name="time"]', '14:00');
    
    await page.click('button[type="submit"]:has-text("Add")');
    await page.waitForLoadState('networkidle');

    // Verify created
    await expect(page.getByText('Original Activity')).toBeVisible({ timeout: 10000 });

    // Click edit button (first button in the activity card)
    const activityHeading = page.locator('h4:has-text("Original Activity")');
    await activityHeading.waitFor({ state: 'visible' });
    
    const editButton = page.locator('h4:has-text("Original Activity")').locator('..').locator('..').locator('button').first();
    await editButton.click();

    // Wait for edit form
    await expect(page.getByRole('heading', { name: /edit activity/i })).toBeVisible({ timeout: 10000 });

    // Modify details - clear fields first to ensure proper updates
    await page.fill('input[name="name"]', '');
    await page.fill('input[name="name"]', 'Updated Activity Name');
    await page.fill('textarea[name="description"]', '');
    await page.fill('textarea[name="description"]', 'Updated description with new details');
    await page.fill('input[name="time"]', '16:00');

    // Submit
    await page.click('button[type="submit"]:has-text("Save Changes")');
    await page.waitForLoadState('networkidle');
    
    // Wait for DOM update after edit
    await page.waitForTimeout(1000);

    // Verify changes
    await expect(page.getByText('Updated Activity Name')).toBeVisible();
    await expect(page.getByText('Updated description with new details')).toBeVisible();
    await expect(page.getByText('16:00')).toBeVisible();
    
    // Verify old content gone
    await expect(page.getByText('Original Activity')).not.toBeVisible();
    await expect(page.getByText('Original description')).not.toBeVisible();
  });

  test('TC-UC2-05: Should delete an activity and remove it from the list without UI errors', async ({ page }) => {
    // Wait for page ready
    await page.waitForSelector('button:has-text("Add Activity")', { timeout: 10000 });
    
    // Create activity to delete
    await page.click('button:has-text("Add Activity")');
    await page.waitForSelector('input[name="name"]', { timeout: 10000 });
    
    await page.fill('input[name="name"]', 'Activity to Delete');
    await page.fill('textarea[name="description"]', 'This will be deleted');
    
    const activityDate = new Date();
    activityDate.setDate(activityDate.getDate() + 2);
    await page.fill('input[name="date"]', activityDate.toISOString().split('T')[0]);
    
    await page.click('button[type="submit"]:has-text("Add")');
    await page.waitForLoadState('networkidle');

    // Verify exists
    await expect(page.getByText('Activity to Delete')).toBeVisible({ timeout: 10000 });

    // Count before deletion
    const activitiesBeforeDelete = await page.locator('h4:has-text("Activity to Delete")').count();
    expect(activitiesBeforeDelete).toBeGreaterThan(0);

    // Handle confirmation dialog
    page.on('dialog', dialog => dialog.accept());

    // Click delete button (second button in the activity card)
    const activityHeading = page.locator('h4:has-text("Activity to Delete")');
    await activityHeading.waitFor({ state: 'visible' });
    
    const deleteButton = page.locator('h4:has-text("Activity to Delete")').locator('..').locator('..').locator('button').nth(1);
    await deleteButton.click();

    // Wait for deletion
    await page.waitForTimeout(1000);
    await page.waitForLoadState('networkidle');

    // Verify deleted
    await expect(page.getByText('Activity to Delete')).not.toBeVisible();
    
    const activitiesAfterDelete = await page.locator('h4:has-text("Activity to Delete")').count();
    expect(activitiesAfterDelete).toBe(0);

    // Verify page still functional
    await expect(page.getByRole('button', { name: /add activity/i })).toBeVisible();
  });

  test('Should handle multiple activities on the same day correctly', async ({ page }) => {
    await page.waitForSelector('button:has-text("Add Activity")', { timeout: 10000 });
    
    const testDate = new Date();
    testDate.setDate(testDate.getDate() + 3);
    const dateString = testDate.toISOString().split('T')[0];

    // Add first activity
    await page.click('button:has-text("Add Activity")');
    await page.waitForSelector('input[name="name"]', { timeout: 10000 });
    await page.fill('input[name="name"]', 'Morning Activity');
    await page.fill('input[name="date"]', dateString);
    await page.fill('input[name="time"]', '09:00');
    await page.click('button[type="submit"]:has-text("Add")');
    await page.waitForLoadState('networkidle');

    // Add second activity
    await page.waitForSelector('button:has-text("Add Activity")', { timeout: 10000 });
    await page.click('button:has-text("Add Activity")');
    await page.waitForSelector('input[name="name"]', { timeout: 10000 });
    await page.fill('input[name="name"]', 'Afternoon Activity');
    await page.fill('input[name="date"]', dateString);
    await page.fill('input[name="time"]', '15:00');
    await page.click('button[type="submit"]:has-text("Add")');
    await page.waitForLoadState('networkidle');

    // Verify both visible
    await expect(page.getByText('Morning Activity')).toBeVisible();
    await expect(page.getByText('Afternoon Activity')).toBeVisible();

    // Verify same date header
    const dateHeader = page.locator('h3').filter({ hasText: testDate.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })});
    await expect(dateHeader).toBeVisible();
    
    // Verify count
    await expect(page.getByText('2 activities')).toBeVisible();
  });

  test('Should switch between list, map, and bookings views', async ({ page }) => {
    // Verify list view
    await expect(page.getByRole('button', { name: /activities/i })).toBeVisible();

    // Switch to map view
    await page.click('button:has-text("Map & Route")');
    await page.waitForTimeout(500);
    
    const mapButton = page.getByRole('button', { name: /map & route/i });
    await expect(mapButton).toBeVisible();

    // Switch to bookings view
    await page.click('button:has-text("Bookings")');
    await page.waitForTimeout(500);
    
    const bookingsButton = page.getByRole('button', { name: /bookings/i });
    await expect(bookingsButton).toBeVisible();

    // Switch back to list view
    await page.click('button:has-text("Activities")');
    await page.waitForTimeout(500);
    
    const activitiesButton = page.getByRole('button', { name: /activities/i });
    await expect(activitiesButton).toBeVisible();
  });

  test('Should navigate back to trips list', async ({ page }) => {
    // Click back button
    await page.click('button:has-text("Back to Trips")');
    await page.waitForLoadState('networkidle');

    // Verify on trips page
    await expect(page.getByRole('button', { name: /create new trip/i })).toBeVisible();
  });
});
