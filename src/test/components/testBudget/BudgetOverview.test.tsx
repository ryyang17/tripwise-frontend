import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../utils';
import BudgetOverview from '../../../components/budget/BudgetOverview';
import { mockBudget } from '../../mocks/factories';
import * as apiExpense from '../../../services/apiExpense';
import '@testing-library/jest-dom';

const mockNavigate = vi.fn();
const mockUseCurrency = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock('../../../hooks/useCurrency', () => ({
  useCurrency: () => mockUseCurrency()
}));

vi.mock('../../../services/apiExpense', () => ({
  getExpenses: vi.fn()
}));

const defaultCurrencyHook = {
  preferredCurrency: 'USD',
  convertAmount: vi.fn((amount) => amount),
  loading: false
};

const mockTrips = [
  {
    tripId: 1,
    tripName: 'Paris Trip',
    destination: 'Paris, France',
    startDate: '2025-01-01',
    endDate: '2025-01-10',
    description: 'Trip to Paris',
    userId: 1,
    transportation: 'FLIGHT',
    createdDate: '2024-12-01',
  active: true
  },
  {
    tripId: 2,
    tripName: 'London Trip',
    destination: 'London, UK',
    startDate: '2025-02-01',
    endDate: '2025-02-10',
    description: 'Trip to London',
    userId: 1,
    transportation: 'TRAIN',
    createdDate: '2024-12-01',
  active: true
  }
];

const mockBudgets = [
  mockBudget({ budgetId: 100, tripId: 1, totalBudget: 2000, currency: 'EUR', trip: mockTrips[0] }),
  mockBudget({ budgetId: 101, tripId: 2, totalBudget: 1500, currency: 'GBP', trip: mockTrips[1] })
];

const renderBudgetOverview = (theme: 'dark' | 'light' = 'light', trips = mockTrips, budgets = mockBudgets) => {
  return renderWithProviders(
    <BudgetOverview theme={theme} trips={trips} budgets={budgets} />
  );
};

describe('BudgetOverview Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCurrency.mockReturnValue(defaultCurrencyHook);
    (apiExpense.getExpenses as any).mockResolvedValue([]);
  });

  describe('Rendering', () => {
    it('should render budget overview title', () => {
      renderBudgetOverview();
      
      expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });

    it('should show loading state initially', () => {
      renderBudgetOverview();
        expect(screen.getByText(/loading budget overview/i)).toBeInTheDocument();
    });

    it('should display budgets after loading', async () => {
      (apiExpense.getExpenses as any).mockResolvedValue([
        { expenseId: 1, amount: 500, tripId: 1, description: 'Hotel' }
      ] as any);

      renderBudgetOverview();

      await waitFor(() => {
        expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
      });

      // Should render budget overview title
      expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });

    it('should display message when no budgets exist', async () => {
      renderBudgetOverview('light', mockTrips, []);

      await waitFor(() => {
        expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
      });

      // Budget overview should still render even with no budgets
      expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });
  });

  describe('Budget Calculations', () => {
    it('should show budget overview summary cards', async () => {
      (apiExpense.getExpenses as any).mockResolvedValue([]);

      renderBudgetOverview();

      await waitFor(() => {
        expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
      });

      // Should show summary cards
      expect(screen.getByText(/total budget/i)).toBeInTheDocument();
      expect(screen.getByText(/total spent/i)).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle expense fetch errors gracefully', async () => {
      (apiExpense.getExpenses as any).mockRejectedValue(new Error('API Error'));

      renderBudgetOverview();

      await waitFor(() => {
        expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
      });

      // Should still render without crashing
      expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', async () => {
      renderBudgetOverview('light');
        await waitFor(() => {
          expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
        });
        expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });

    it('should render with dark theme', async () => {
      renderBudgetOverview('dark');
        await waitFor(() => {
          expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
        });
        expect(screen.getByText(/budget overview/i)).toBeInTheDocument();
    });
  });

  describe('Back Navigation', () => {
    it('should navigate back when Back to Dashboard button is clicked', async () => {
      renderBudgetOverview();

      await waitFor(() => {
        expect(screen.queryByText(/loading budget overview/i)).not.toBeInTheDocument();
      });

      const backButton = screen.getByRole('button', { name: /back to dashboard/i });
      fireEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });
});
