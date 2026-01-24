import { vi } from 'vitest';
import { CreateBudgetDto, UpdateBudgetDto } from '../../../types/Budget';
import { mockBudget } from '../../mocks/factories';

// Mock budget functions
export const mockApiBudget = {
  getBudget: vi.fn(),
  addBudget: vi.fn(),
  updateBudget: vi.fn(),
  removeBudget: vi.fn()
};

// Setup 
export const setupBudgetApiMocks = () => {
  // Default successful responses
  mockApiBudget.getBudget.mockImplementation(async (tripId: number) => {
    return mockBudget({ tripId });
  });

  mockApiBudget.addBudget.mockImplementation(async (tripId: number, budgetData: CreateBudgetDto) => {
    return mockBudget({
      tripId,
      totalBudget: budgetData.totalBudget,
      currency: budgetData.currency,
      budgetId: 1
    });
  });

  mockApiBudget.updateBudget.mockImplementation(async (tripId: number, budgetData: UpdateBudgetDto) => {
    return mockBudget({
      tripId,
      totalBudget: budgetData.totalBudget,
      currency: budgetData.currency
    });
  });

  mockApiBudget.removeBudget.mockImplementation(async () => {
    return true;
  });
};

// Helper function to reset all mocks
export const resetBudgetApiMocks = () => {
  Object.values(mockApiBudget).forEach(mock => {
    mock.mockReset();
  });
  setupBudgetApiMocks();
};

export default mockApiBudget;
