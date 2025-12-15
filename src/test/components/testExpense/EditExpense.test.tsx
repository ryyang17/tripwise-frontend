import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import EditExpense from '../../../components/expenses/EditExpense';
import '@testing-library/jest-dom';

// Mocks
const mockNavigate = vi.fn();
const mockParams = { id: '1', expenseId: '42' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

const mockUpdateExpense = vi.fn().mockResolvedValue(undefined);
const mockFetchExpenses = vi.fn();
const mockFetchActiveCategories = vi.fn();

const existingExpense = {
  expenseId: 42,
  tripId: 1,
  description: 'Taxi from airport',
  amount: 30,
  originalAmount: 30,
  currency: 'USD',
  category: { categoryId: 1, categoryName: 'Transport', isActive: true, createdDate: '' },
  expenseDate: '2024-02-01',
  receiptUrl: '',
  isValidated: true
};

vi.mock('../../../hooks/useExpense', () => ({
  useExpense: (tripId: number) => ({
    expenses: [existingExpense],
    fetchExpenses: mockFetchExpenses,
    updateExpense: mockUpdateExpense
  })
}));

vi.mock('../../../hooks/useExpenseCategory', () => ({
  useExpenseCategory: () => ({
    categories: [{ categoryId: 1, categoryName: 'Transport', isActive: true, createdDate: '' }],
    fetchActiveCategories: mockFetchActiveCategories
  })
}));

vi.mock('../../../hooks/useCurrency', () => ({
  useCurrency: () => ({
    preferredCurrency: 'USD',
    convertAmount: vi.fn(),
    formatCurrency: (amt: number, curr?: string) => `$${amt.toFixed(2)}`
  })
}));

vi.mock('../../../components/common/CurrencySelector', () => ({
  __esModule: true,
  default: ({ value, onChange }: any) => (
    <select data-testid="currency-selector" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="USD">USD</option>
      <option value="EUR">EUR</option>
    </select>
  )
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

const renderEditExpense = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <EditExpense theme={theme} />
    </BrowserRouter>
  );
};

describe('EditExpense Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders header and form fields prefilled with existing expense', async () => {
    renderEditExpense();

    expect(screen.getByText(/Edit Expense/i)).toBeInTheDocument();

    // Fields should be prefilled from existingExpense
    await waitFor(() => {
      expect((screen.getByLabelText(/Description/i) as HTMLInputElement).value).toBe('Taxi from airport');
    });
    await waitFor(() => {
      expect((screen.getByLabelText(/Amount in/i) as HTMLInputElement).value).toBe('30');
    });
    await waitFor(() => {
      expect((screen.getByLabelText(/Date/i) as HTMLInputElement).value).toBe('2024-02-01');
    });
  });

  it('updates the expense and navigates back on submit', async () => {
    renderEditExpense();

    const descriptionInput = screen.getByLabelText(/Description/i) as HTMLInputElement;
    const amountInput = screen.getByLabelText(/Amount in/i) as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /Update Expense/i });

    // Change description and amount
    await userEvent.clear(descriptionInput);
    await userEvent.type(descriptionInput, 'Taxi and tip');
    await userEvent.clear(amountInput);
    await userEvent.type(amountInput, '35');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateExpense).toHaveBeenCalledWith(42, expect.objectContaining({ description: 'Taxi and tip', originalAmount: 35 }));
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/expenses/1');
    });
  });

  it('shows budget warning when edited amount will exceed budget', async () => {
    // Mock budget hook to low value
    vi.mocked(require('../../../hooks/useBudget').useBudget).mockReturnValueOnce({ budget: { totalBudget: 10 }, fetchBudget: vi.fn() });

    renderEditExpense();

    const amountInput = screen.getByLabelText(/Amount in/i) as HTMLInputElement;

    await userEvent.clear(amountInput);
    await userEvent.type(amountInput, '100');

    await waitFor(() => {
      expect(screen.getByText(/Warning: This will exceed your budget!/i)).toBeInTheDocument();
    });
  });
});
