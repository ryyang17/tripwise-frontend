import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import BudgetOverview from '../../../components/budget/BudgetOverview';
import mockApiBudget, { resetBudgetApiMocks } from './apiBudget.mock';
import * as apiExpense from '../../../services/apiExpense';
import { renderWithProviders } from '../../utils';

describe('BudgetOverview integration (expenses + apiBudget mock)', () => {
  const mockTrips = [
    { tripId: 1, tripName: 'Paris', destination: 'Paris, FR', startDate: '2025-01-01', endDate: '2025-01-05' },
    { tripId: 2, tripName: 'London', destination: 'London, UK', startDate: '2025-02-01', endDate: '2025-02-05' }
  ];

  // setup before each test
  beforeEach(() => {
    vi.clearAllMocks();
    resetBudgetApiMocks();
    vi.spyOn(apiExpense, 'getExpenses').mockResolvedValue([] as any);
  });

  it('render totals en call getExpenses for each trip', async () => {
    const b1 = await (mockApiBudget.getBudget as any)(1);
    const b2 = await (mockApiBudget.getBudget as any)(2);
    const budgets = [b1, b2];

    (apiExpense.getExpenses as any).mockImplementation(async (tripId: number) => {
      if (tripId === 1) return [{ expenseId: 1, amount: 500, tripId: 1 }];
      if (tripId === 2) return [{ expenseId: 2, amount: 200, tripId: 2 }];
      return [];
    });

    renderWithProviders(<BudgetOverview theme="light" trips={mockTrips} budgets={budgets as any} />);

    await waitFor(() => {
      expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    expect(apiExpense.getExpenses).toHaveBeenCalledWith(1);
    expect(apiExpense.getExpenses).toHaveBeenCalledWith(2);
    expect(screen.getByText(/total budget/i)).toBeInTheDocument();
    expect(screen.getByText(/total spent/i)).toBeInTheDocument();
  });

  it('attempts to load expenses even when budgets are provided', async () => {
    const b1 = await (mockApiBudget.getBudget as any)(1);
    const b2 = await (mockApiBudget.getBudget as any)(2);
    const budgets = [b1, b2];

    (apiExpense.getExpenses as any).mockResolvedValue([]);

    renderWithProviders(<BudgetOverview theme="light" trips={mockTrips} budgets={budgets as any} />);

    await waitFor(() => {
      expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
    });

    expect(apiExpense.getExpenses).toHaveBeenCalledWith(1);
    expect(apiExpense.getExpenses).toHaveBeenCalledWith(2);
  });
});
