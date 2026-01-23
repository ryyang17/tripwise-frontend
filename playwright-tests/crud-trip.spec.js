const { test, expect } = require('@playwright/test');

// configuratie voor test gebruiker
const TEST_USERNAME = process.env.TEST_USERNAME || 'test';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'Test123@';

// Deze functie logt in voor elke test
test.beforeEach(async ({ page }) => {

  await page.goto('/login');
  await page.waitForLoadState('networkidle');

  await page.locator('input#username').fill(TEST_USERNAME);
  await page.locator('input#password').fill(TEST_PASSWORD);
  
  await page.locator('button[type="submit"]:has-text("Login")').click();
  await page.waitForURL('**/dashboard', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
}); 


test.describe('CRUD Trip E2E Test', () => {
  
  test('Maak een trip aan, bewerken, en verwijderen', async ({ page }) => {
    
    // Test data
    const tripNaam = `E2E Test Trip ${Date.now()}`;
    const bestemming = 'Amsterdam';
    const nieuweBestemming = 'Rotterdam';
    const vandaag = new Date();
    const startDatum = vandaag.toISOString().slice(0, 10);
    const eindDatum = new Date(vandaag.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    
    console.log('STAP 1: Trip aanmaken');
    
    await page.goto('/trips/create');
    await page.waitForLoadState('networkidle');

    await page.locator('input[placeholder="Enter your trip name"]').fill(tripNaam);
    
    await page.locator('input[placeholder="Enter destination"]').fill(bestemming);

    const datumVelden = page.locator('input[type="date"]');
    await datumVelden.first().fill(startDatum);
    await datumVelden.nth(1).fill(eindDatum);

    const beschrijvingVeld = page.locator('textarea[placeholder="Enter trip description"]');
    await beschrijvingVeld.fill('Aangemaakt door E2E test');

    await page.locator('button:has-text("Create Trip")').click();
    
    await page.waitForTimeout(1000);
    await page.goto('/trips');
    await page.waitForLoadState('networkidle');


    console.log('STAP 2: Trip verificatie');
    
    // Zoek de trip card met de juiste naam
    const tripCard = page.locator(`h3:has-text("${tripNaam}")`).locator('xpath=ancestor::*[@data-trip-id]').first();
    
    await expect(tripCard).toBeVisible({ timeout: 10000 });
    await expect(tripCard).toContainText(bestemming);
    
    // Bewaar trip ID voor later gebruik
    const tripId = await tripCard.getAttribute('data-trip-id');
    console.log('Trip aangemaakt met ID:', tripId);

 
    console.log('STAP 3: Trip bewerken');
    
    await tripCard.locator('button:has-text("Edit")').click();
    await page.waitForLoadState('networkidle');

    // Wijzig de trip naam (voeg "(bewerkt)" toe)
    const nieuweNaam = tripNaam + ' (bewerkt)';
    const naamVeld = page.locator('input[type="text"]').first();
    await naamVeld.clear();
    await naamVeld.fill(nieuweNaam);
    
    const bestemmingVeld = page.locator('input[type="text"]').nth(1);
    await bestemmingVeld.clear();
    await bestemmingVeld.fill(nieuweBestemming);
    
    await page.locator('button:has-text("Save Changes")').click();
    
    await page.waitForURL('**/trips', { timeout: 10000 });
    await page.waitForLoadState('networkidle');

    // Verifieer dat de wijzigingen zijn opgeslagen
    const bijgewerkteCard = page.locator(`h3:has-text("${nieuweNaam}")`).locator('xpath=ancestor::*[@data-trip-id]').first();
    await expect(bijgewerkteCard).toBeVisible({ timeout: 10000 });
    await expect(bijgewerkteCard).toContainText(nieuweBestemming);
    console.log('Trip succesvol bijgewerkt');

 
    console.log('STAP 4: Trip verwijderen');
    
    await bijgewerkteCard.locator('button:has-text("Edit")').click();
    await page.waitForLoadState('networkidle');
    
    await page.locator('button:has-text("Delete Trip")').click();
    
    // Wacht tot modal zichtbaar is
    await page.locator('h2:has-text("Delete Trip")').waitFor({ state: 'visible' });
    
    //gebruik force om de waarschuwing te negeren
    await page.locator('button:has-text("Delete")').first().click({ force: true });
    
    await page.waitForURL('**/trips', { timeout: 10000 });
    await page.waitForLoadState('networkidle');

    await expect(page.locator(`h3:has-text("${nieuweNaam}")`)).toHaveCount(0, { timeout: 10000 });
    console.log('Trip succesvol verwijderd');
    
  });
});
