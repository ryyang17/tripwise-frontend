import { vi } from 'vitest';
import { CreateBudgetDto, UpdateBudgetDto } from '../../types/Budget';
import { mockBudget } from './factories';

// Mock the entire apiBudget module
export const mockApiBudget = {
  getBudget: vi.fn(),
  addBudget: vi.fn(),
  updateBudget: vi.fn(),
  removeBudget: vi.fn()
};

// Setup default mock implementations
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
      budgetId: Math.floor(Math.random() * 1000)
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

// Setup error responses for testing error scenarios
export const setupBudgetApiErrors = () => {
  const networkError = new Error('Network error');
  const serverError = new Error('Server error');
  const validationError = new Error('Validation failed');

  return {
    networkError: () => {
      mockApiBudget.getBudget.mockRejectedValue(networkError);
      mockApiBudget.addBudget.mockRejectedValue(networkError);
      mockApiBudget.updateBudget.mockRejectedValue(networkError);
      mockApiBudget.removeBudget.mockRejectedValue(networkError);
    },
    serverError: () => {
      mockApiBudget.getBudget.mockRejectedValue(serverError);
      mockApiBudget.addBudget.mockRejectedValue(serverError);
      mockApiBudget.updateBudget.mockRejectedValue(serverError);
      mockApiBudget.removeBudget.mockRejectedValue(serverError);
    },
    validationError: () => {
      mockApiBudget.addBudget.mockRejectedValue(validationError);
      mockApiBudget.updateBudget.mockRejectedValue(validationError);
    },
    getBudgetNotFound: () => {
      mockApiBudget.getBudget.mockResolvedValue(null);
    }
  };
};

// Setup specific scenarios for more complex testing
export const setupBudgetApiScenarios = () => {
  return {
    // Simulate slow network
    slowNetwork: (delay: number = 2000) => {
      mockApiBudget.getBudget.mockImplementation((tripId: number) => 
        new Promise(resolve => 
          setTimeout(() => resolve(mockBudget({ tripId })), delay)
        )
      );
    },
    
    // Simulate partial failures
    intermittentFailure: () => {
      let callCount = 0;
      mockApiBudget.addBudget.mockImplementation(async (tripId: number, budgetData: CreateBudgetDto) => {
        callCount++;
        if (callCount % 2 === 1) {
          throw new Error('Intermittent server error');
        }
        return mockBudget({
          tripId,
          totalBudget: budgetData.totalBudget,
          currency: budgetData.currency
        });
      });
    },

    // Simulate concurrent modification
    concurrentModification: () => {
      mockApiBudget.updateBudget.mockRejectedValue(
        new Error('Budget was modified by another user')
      );
    },

    // Simulate malformed response
    malformedResponse: () => {
      mockApiBudget.getBudget.mockImplementation(async () => {
        // Return data that doesn't match Budget interface
        return { invalidField: 'test' } as any;
      });
    }
  };
};

// Helper function to reset all mocks
export const resetBudgetApiMocks = () => {
  Object.values(mockApiBudget).forEach(mock => {
    mock.mockClear();
    mock.mockReset();
  });
  setupBudgetApiMocks(); // Re-setup default implementations
};

// Export for direct use in tests
export default mockApiBudget;