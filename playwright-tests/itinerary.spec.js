const { test, expect } = require('@playwright/test');

// configuratie voor test gebruiker
const TEST_USERNAME = process.env.TEST_USERNAME || 'test';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'Test123@';

test.beforeEach(async ({ page }) => {
	await page.goto('/login');
	await page.waitForLoadState('networkidle');

	await page.locator('input#username').fill(TEST_USERNAME);
	await page.locator('input#password').fill(TEST_PASSWORD);

	await page.locator('button[type="submit"]:has-text("Login")').click();
	await page.waitForURL('**/dashboard', { timeout: 10000 });
	await page.waitForLoadState('networkidle');
});


test.describe('CRUD Itinerary E2E Test', () => {
	test('Maak, bewerk en verwijder een activity', async ({ page }) => {
		// Test data
		const tripNaam = `E2E Itinerary Trip ${Date.now()}`;
		const bestemming = 'Amsterdam';
		const activiteitNaam = `E2E Activity ${Date.now()}`;
		const bijgewerkteNaam = `${activiteitNaam} (bewerkt)`;
		const locatie = 'Van Gogh Museum';
		const nieuweLocatie = 'Rijksmuseum';
		const vandaag = new Date();
		const startDatum = vandaag.toISOString().slice(0, 10);
		const eindDatum = new Date(vandaag.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

		// STAP 1: Trip aanmaken (basis voor itinerary)
		await page.goto('/trips/create');
		await page.waitForLoadState('networkidle');

		await page.locator('input[placeholder="Enter your trip name"]').fill(tripNaam);
		await page.locator('input[placeholder="Enter destination"]').fill(bestemming);

		const datumVelden = page.locator('input[type="date"]');
		await datumVelden.first().fill(startDatum);
		await datumVelden.nth(1).fill(eindDatum);

		await page.locator('textarea[placeholder="Enter trip description"]').fill('Itinerary E2E test trip');
		await page.locator('[data-testid="trip-create-btn"]').click();
		// wacht op succesvolle create state zodat API klaar is
		await page.locator('h2:has-text("Trip Created Successfully!")').waitFor({ timeout: 15000 });

		await page.goto('/trips');
		await page.waitForLoadState('networkidle');

		// Zoek de trip card en pak tripId
		const tripCard = page.locator(`h3:has-text("${tripNaam}")`).locator('xpath=ancestor::*[@data-trip-id]').first();
		await expect(tripCard).toBeVisible({ timeout: 20000 });
		const tripId = await tripCard.getAttribute('data-trip-id');

		// STAP 2: Ga naar itinerary voor deze trip
		await page.goto(`/itinerary/${tripId}`);
		await page.waitForLoadState('networkidle');

		// STAP 3: Activity aanmaken
		await page.locator('[data-testid="activity-create-nav-btn"]').click();
		await page.waitForLoadState('networkidle');

		await page.locator('input[name="name"]').fill(activiteitNaam);
		await page.locator('input[name="date"]').fill(startDatum);
		await page.locator('input[name="time"]').fill('10:30');
		await page.locator('input[name="location"]').fill(locatie);
		await page.locator('input[name="estimatedCost"]').fill('25');
		await page.locator('textarea[name="description"]').fill('Aangemaakt via itinerary E2E test');

		await page.locator('[data-testid="activity-submit-btn"]').click();
		await page.waitForURL(`**/itinerary/${tripId}`);
		await page.waitForLoadState('networkidle');

		// Verifieer dat activity zichtbaar is
		const activityCard = page.locator(`h4:has-text("${activiteitNaam}")`).locator('xpath=ancestor::*[contains(@class,"rounded-lg")]').first();
		await expect(activityCard).toBeVisible({ timeout: 10000 });
		await expect(activityCard).toContainText(locatie);

		// STAP 4: Activity bewerken
		await activityCard.locator('[data-testid="activity-edit-btn"]').click();
		await page.waitForLoadState('networkidle');

		await page.locator('input[name="name"]').fill(bijgewerkteNaam);
		await page.locator('input[name="time"]').fill('15:00');
		await page.locator('input[name="location"]').fill(nieuweLocatie);
		await page.locator('[data-testid="activity-save-btn"]').click();

		await page.waitForURL(`**/itinerary/${tripId}`);
		await page.waitForLoadState('networkidle');

		const bijgewerkteCard = page.locator(`h4:has-text("${bijgewerkteNaam}")`).locator('xpath=ancestor::*[contains(@class,"rounded-lg")]').first();
		await expect(bijgewerkteCard).toBeVisible({ timeout: 10000 });
		await expect(bijgewerkteCard).toContainText(nieuweLocatie);

		// STAP 5: Activity verwijderen
		await bijgewerkteCard.locator('[data-testid="activity-delete-btn"]').click();
		await page.locator('h2:has-text("Delete Activity")').waitFor({ state: 'visible', timeout: 10000 });
		await page.locator('button:has-text("Delete")').click({ force: true });

		await page.waitForURL(`**/itinerary/${tripId}`);
		await page.waitForLoadState('networkidle');
		await expect(page.locator(`h4:has-text("${bijgewerkteNaam}")`)).toHaveCount(0, { timeout: 10000 });

	});
});
