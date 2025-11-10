/**
 * Mock data factories for testing
 * These functions generate test data objects with sensible defaults
 * that can be overridden as needed
 */

import { Trip, CreateTripDto, UpdateTripDto, Transportation } from '../../types';
import { Expense } from '../../types/expense';
import { Budget, CreateBudgetDto } from '../../types/Budget';
import { ExpenseCategory } from '../../types/ExpenseCategory';
import { User } from '../../types/User';

/**
 * Generate a mock Trip object
 */
export const mockTrip = (overrides: Partial<Trip> = {}): Trip => ({
  tripId: 1,
  userId: 1,
  tripName: 'Test Trip to Amsterdam',
  startDate: '2025-01-01',
  endDate: '2025-01-07',
  destination: 'Amsterdam, Netherlands',
  destinationCoords: { lat: 52.3676, lng: 4.9041 },
  description: 'A wonderful trip to explore Amsterdam',
  transportation: 'plane',
  createdDate: '2024-11-01T10:00:00',
  isActive: true,
  ...overrides,
});

/**
 * Generate a mock CreateTripDto object
 */
export const mockCreateTripDto = (overrides: Partial<CreateTripDto> = {}): CreateTripDto => ({
  userId: 1,
  tripName: 'New Trip',
  startDate: '2025-02-01',
  endDate: '2025-02-07',
  destination: 'Paris, France',
  destinationCoords: { lat: 48.8566, lng: 2.3522 },
  description: 'A trip to Paris',
  transportation: 'train' as Transportation,
  ...overrides,
});

/**
 * Generate a mock UpdateTripDto object
 */
export const mockUpdateTripDto = (overrides: Partial<UpdateTripDto> = {}): UpdateTripDto => ({
  tripId: 1,
  userId: 1,
  tripName: 'Updated Trip',
  startDate: '2025-02-01',
  endDate: '2025-02-07',
  destination: 'London, UK',
  description: 'Updated trip description',
  transportation: 'plane' as Transportation,
  ...overrides,
});

/**
 * Generate a mock Expense object
 */
export const mockExpense = (overrides: Partial<Expense> = {}): Expense => ({
  expenseId: 1,
  tripId: 1,
  description: 'Hotel Accommodation',
  amount: 150.00,
  originalAmount: 150.00,
  currency: 'EUR',
  category: mockExpenseCategory(),
  expenseDate: '2025-01-02',
  createdDate: '2024-11-01T10:00:00',
  receiptUrl: '',
  isValidated: false,
  isSharedExpense: false,
  ...overrides,
});

/**
 * Generate a mock shared Expense object
 */
export const mockSharedExpense = (overrides: Partial<Expense> = {}): Expense => ({
  ...mockExpense(),
  isSharedExpense: true,
  paidById: 1,
  splitWith: [1, 2, 3],
  splitEvenly: true,
  ...overrides,
});

/**
 * Generate a mock ExpenseCategory object
 */
export const mockExpenseCategory = (overrides: Partial<ExpenseCategory> = {}): ExpenseCategory => ({
  categoryId: 1,
  categoryName: 'Accommodation',
  categoryDescription: 'Hotel and lodging expenses',
  isActive: true,
  createdDate: '2024-11-01T10:00:00',
  ...overrides,
});

/**
 * Generate a mock Budget object
 */
export const mockBudget = (overrides: Partial<Budget> = {}): Budget => {
  const tripId = overrides.tripId ?? 1;
  // Budget.trip must match the Budget type's trip shape, not the full Trip type
  const trip = overrides.trip || {
    tripId,
    userId: 1,
    tripName: 'Test Trip to Amsterdam',
    startDate: '2025-01-01',
    endDate: '2025-01-07',
    destination: 'Amsterdam, Netherlands',
    description: 'A wonderful trip to explore Amsterdam',
    transportation: 'plane',
    createdDate: '2024-11-01T10:00:00',
    active: true,
  };
  return {
    budgetId: 1,
    tripId,
    totalBudget: 2000.00,
    currency: 'EUR',
    createdDate: '2024-11-01T10:00:00',
    categories: [],
    trip,
    ...overrides,
  };
};

/**
 * Generate a mock CreateBudgetDto object
 */
export const mockCreateBudgetDto = (overrides: Partial<CreateBudgetDto> = {}): CreateBudgetDto => ({
  totalBudget: 1500.00,
  currency: 'EUR',
  ...overrides,
});

/**
 * Generate a mock User object
 */
export const mockUser = (overrides: Partial<User> = {}): User => ({
  userId: 1,
  username: 'testuser',
  name: 'Test User',
  email: 'test@example.com',
  bio: 'Test user bio',
  location: 'Amsterdam, Netherlands',
  joinDate: '2024-11-01T10:00:00',
  favoriteDestination: 'Paris',
  travelStyle: 'Adventure',
  notifications: true,
  currency: 'EUR',
  createdDate: '2024-11-01T10:00:00',
  ...overrides,
});

/**
 * Generate multiple mock trips
 */
export const mockTrips = (count: number = 3): Trip[] => {
  return Array.from({ length: count }, (_, i) => mockTrip({
    tripId: i + 1,
    tripName: `Trip ${i + 1}`,
    destination: ['Amsterdam', 'Paris', 'London', 'Berlin', 'Rome'][i % 5],
  }));
};

/**
 * Generate multiple mock expenses
 */
export const mockExpenses = (count: number = 5, tripId: number = 1): Expense[] => {
  return Array.from({ length: count }, (_, i) => mockExpense({
    expenseId: i + 1,
    tripId,
    description: ['Hotel', 'Food', 'Transport', 'Activities', 'Shopping'][i % 5],
    amount: (i + 1) * 50,
  }));
};

/**
 * Generate multiple mock expense categories
 */
export const mockExpenseCategories = (count: number = 5): ExpenseCategory[] => {
  const categoryNames = ['Accommodation', 'Food & Drink', 'Transportation', 'Activities', 'Shopping'];
  return Array.from({ length: count }, (_, i) => mockExpenseCategory({
    categoryId: i + 1,
    categoryName: categoryNames[i % categoryNames.length],
    categoryDescription: `${categoryNames[i % categoryNames.length]} expenses`,
  }));
};

/**
 * Generate mock exchange rate data
 */
export const mockExchangeRate = (from: string = 'EUR', to: string = 'USD', rate: number = 1.2) => ({
  from,
  to,
  rate,
  lastUpdated: '2025-11-07T10:00:00',
});

/**
 * Generate mock currency data
 */
export const mockCurrency = (code: string = 'EUR', name: string = 'Euro', symbol: string = '€') => ({
  code,
  name,
  symbol,
});

/**
 * Common test currencies
 */
export const mockCurrencies = () => [
  mockCurrency('EUR', 'Euro', '€'),
  mockCurrency('USD', 'US Dollar', '$'),
  mockCurrency('GBP', 'British Pound', '£'),
  mockCurrency('JPY', 'Japanese Yen', '¥'),
];
