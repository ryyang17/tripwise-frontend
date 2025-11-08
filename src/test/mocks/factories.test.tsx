import { describe, it, expect } from 'vitest';
import {
  mockTrip,
  mockCreateTripDto,
  mockUpdateTripDto,
  mockExpense,
  mockSharedExpense,
  mockExpenseCategory,
  mockBudget,
  mockCreateBudgetDto,
  mockUser,
  mockTrips,
  mockExpenses,
  mockExpenseCategories,
  mockExchangeRate,
  mockCurrency,
  mockCurrencies
} from '../mocks/factories';

describe('Mock Factories', () => {
  describe('mockTrip', () => {
    it('should generate a valid Trip object with default values', () => {
      const trip = mockTrip();
      
      expect(trip).toMatchObject({
        tripId: expect.any(Number),
        userId: expect.any(Number),
        tripName: expect.any(String),
        startDate: expect.any(String),
        endDate: expect.any(String),
        destination: expect.any(String),
        destinationCoords: expect.objectContaining({
          lat: expect.any(Number),
          lng: expect.any(Number)
        }),
        description: expect.any(String),
        transportation: expect.any(String),
        createdDate: expect.any(String),
        isActive: expect.any(Boolean)
      });
    });

    it('should accept overrides for Trip properties', () => {
      const trip = mockTrip({
        tripId: 999,
        tripName: 'Custom Trip'
      });
      
      expect(trip.tripId).toBe(999);
      expect(trip.tripName).toBe('Custom Trip');
    });
  });

  describe('mockCreateTripDto', () => {
    it('should generate a valid CreateTripDto object', () => {
      const dto = mockCreateTripDto();
      
      expect(dto).toMatchObject({
        userId: expect.any(Number),
        tripName: expect.any(String),
        startDate: expect.any(String),
        endDate: expect.any(String),
        destination: expect.any(String)
      });
    });
  });

  describe('mockUpdateTripDto', () => {
    it('should generate a valid UpdateTripDto object', () => {
      const dto = mockUpdateTripDto();
      
      expect(dto).toMatchObject({
        tripId: expect.any(Number),
        userId: expect.any(Number),
        tripName: expect.any(String)
      });
    });
  });

  describe('mockExpense', () => {
    it('should generate a valid Expense object', () => {
      const expense = mockExpense();
      
      expect(expense).toMatchObject({
        expenseId: expect.any(Number),
        tripId: expect.any(Number),
        description: expect.any(String),
        amount: expect.any(Number),
        currency: expect.any(String)
      });
    });

    it('should have positive amount values', () => {
      const expense = mockExpense();
      expect(expense.amount).toBeGreaterThan(0);
    });
  });

  describe('mockSharedExpense', () => {
    it('should generate a shared expense with additional properties', () => {
      const sharedExpense = mockSharedExpense();
      
      expect(sharedExpense.isSharedExpense).toBe(true);
      expect(sharedExpense).toHaveProperty('paidById');
      expect(sharedExpense).toHaveProperty('splitWith');
      expect(Array.isArray(sharedExpense.splitWith)).toBe(true);
    });
  });

  describe('mockExpenseCategory', () => {
    it('should generate a valid ExpenseCategory object', () => {
      const category = mockExpenseCategory();
      
      expect(category).toMatchObject({
        categoryId: expect.any(Number),
        categoryName: expect.any(String),
        isActive: expect.any(Boolean)
      });
    });

    it('should be active by default', () => {
      const category = mockExpenseCategory();
      expect(category.isActive).toBe(true);
    });
  });

  describe('mockBudget', () => {
    it('should generate a valid Budget object', () => {
      const budget = mockBudget();
      
      expect(budget).toMatchObject({
        budgetId: expect.any(Number),
        tripId: expect.any(Number),
        totalBudget: expect.any(Number),
        currency: expect.any(String)
      });
    });
  });

  describe('mockCreateBudgetDto', () => {
    it('should generate a valid CreateBudgetDto object', () => {
      const dto = mockCreateBudgetDto();
      
      expect(dto).toMatchObject({
        totalBudget: expect.any(Number),
        currency: expect.any(String)
      });
    });
  });

  describe('mockUser', () => {
    it('should generate a valid User object', () => {
      const user = mockUser();
      
      expect(user).toMatchObject({
        userId: expect.any(Number),
        username: expect.any(String),
        email: expect.any(String)
      });
    });

    it('should have valid email format', () => {
      const user = mockUser();
      expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
  });

  describe('Array Factories', () => {
    it('should generate multiple trips', () => {
      const trips = mockTrips(5);
      expect(trips).toHaveLength(5);
      expect(trips.every(trip => typeof trip.tripId === 'number')).toBe(true);
    });

    it('should generate multiple expenses', () => {
      const expenses = mockExpenses(3, 1);
      expect(expenses).toHaveLength(3);
      expect(expenses.every(expense => expense.tripId === 1)).toBe(true);
    });

    it('should generate multiple categories', () => {
      const categories = mockExpenseCategories(4);
      expect(categories).toHaveLength(4);
    });
  });

  describe('Currency Utilities', () => {
    it('should generate exchange rate', () => {
      const rate = mockExchangeRate('USD', 'EUR', 0.85);
      
      expect(rate).toEqual({
        from: 'USD',
        to: 'EUR',
        rate: 0.85,
        lastUpdated: expect.any(String)
      });
    });

    it('should generate currency object', () => {
      const currency = mockCurrency('USD', 'US Dollar', '$');
      
      expect(currency).toEqual({
        code: 'USD',
        name: 'US Dollar',
        symbol: '$'
      });
    });

    it('should generate common currencies', () => {
      const currencies = mockCurrencies();
      
      expect(currencies).toHaveLength(4);
      expect(currencies.map(c => c.code)).toEqual(['EUR', 'USD', 'GBP', 'JPY']);
    });
  });

  describe('Override Functionality', () => {
    it('should preserve non-overridden properties', () => {
      const trip = mockTrip({ tripName: 'Custom Name' });
      
      expect(trip.tripName).toBe('Custom Name');
      expect(trip.userId).toEqual(expect.any(Number));
      expect(trip.isActive).toEqual(expect.any(Boolean));
    });
  });
});