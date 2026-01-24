# Unit Testing Setup

#### Budget Components

- CreateBudget.test.tsx (15 tests - all passing)
- EditBudget.test.tsx (13 tests - all passing)
- BudgetOverview.test.tsx (9 tests - all passing)

#### Expense Components

- CategoryManager.test.tsx
- CreateCategory.test.tsx
- CreateExpense.test.tsx
- CreateSharedExpense.test.tsx
- EditCategory.test.tsx
- EditExpense.test.tsx
- EditSharedExpense.test.tsx
- ExpenseList.test.tsx

#### Trip Components

- CreateActivity.test.tsx
- CreateTrip.test.tsx
- EditActivity.test.tsx
- EditTrip.test.tsx
- Itinerary.test.tsx
- TripParticipantsManager.test.tsx
- TripsList.test.tsx
- TripsManager.test.tsx

#### Other Components

- Dashboard.test.tsx
- Profile.test.tsx
- LeafletMapComponent.test.tsx
- RoutePlanner.test.tsx
- ApiUsageMonitor.test.tsx
- BookingIntegration.test.tsx
- BookingManager.test.tsx

# Unit Testing — Snelstart

Kort overzicht en de belangrijkste commando's om tests te gebruiken en te debuggen.

**Belangrijke commands**:

```bash

# Draai alle tests één keer
npm run test:run

# Draai tests in watch-mode (ontwikkeling)
npm run test

# Genereer coverage-rapport
npm run test:coverage

# Draai één testbestand
npx vitest run path/to/testfile.test.tsx

# Open coverage in Windows
start coverage/index.html
```
