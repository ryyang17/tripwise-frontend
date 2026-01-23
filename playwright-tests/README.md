# Playwright E2E Tests

Georganiseerde end-to-end tests voor TripWise applicatie.

## Test Files

- `ui-validation.spec.js` - UI elementen en visuele tests
- `navigation.spec.js` - Routing en navigatie tests
- `api-communication.spec.js` - API en netwerk tests
- `browser-environment.spec.js` - Cross-browser compatibility
- `test-suite-overview.spec.js` - Quick smoke tests

## Run Tests

```bash
# Alle tests
npx playwright test

# Specifieke categorie
npx playwright test ui-validation.spec.js

# Met debug
npx playwright test --debug

# HTML rapport
npx playwright show-report

# UI
npx playwright test --ui
```

## Browsers

Tests runnen in Chromium, Firefox en WebKit.

```bash
npx playwright test --project=chromium
```
