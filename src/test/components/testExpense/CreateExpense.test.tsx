import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CreateExpense from '../../../components/expenses/CreateExpense';
import '@testing-library/jest-dom';

// Mocks
const mockNavigate = vi.fn();
const mockParams = { id: '1' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

const mockAddExpense = vi.fn().mockResolvedValue(undefined);
const mockFetchExpenses = vi.fn();
const mockFetchActiveCategories = vi.fn();
const mockFetchBudget = vi.fn();

vi.mock('../../../hooks/useExpense', () => ({
  useExpense: (tripId: number) => ({
    addExpense: mockAddExpense,
    expenses: [],
    fetchExpenses: mockFetchExpenses
  })
}));

vi.mock('../../../hooks/useExpenseCategory', () => ({
  useExpenseCategory: () => ({
    categories: [{ categoryId: 1, categoryName: 'Food', isActive: true, createdDate: '' }],
    fetchActiveCategories: mockFetchActiveCategories
  })
}));

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({
    budget: { totalBudget: 1000 },
    fetchBudget: mockFetchBudget
  })
}));

vi.mock('../../../hooks/useCurrency', () => ({
  useCurrency: () => ({
    preferredCurrency: 'USD',
    convertAmount: vi.fn()
  })
}));

// Simple CurrencySelector mock to avoid full component behavior
vi.mock('../../../components/common/CurrencySelector', () => ({
  __esModule: true,
  default: ({ value, onChange }: any) => (
    <select data-testid="currency-selector" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="USD">USD</option>
      <option value="EUR">EUR</option>
    </select>
  )
}));

// Mock Auth so component doesn't require provider
vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

const renderCreateExpense = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CreateExpense theme={theme} />
    </BrowserRouter>
  );
};

describe('CreateExpense Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the header and main form elements', () => {
    renderCreateExpense();

    expect(screen.getByText(/Add New Expense/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Amount in/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Date/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Expense/i })).toBeInTheDocument();
  });

  it('submits the form and navigates back to expenses list', async () => {
    renderCreateExpense();

    // Fill form
    const descriptionInput = screen.getByLabelText(/Description/i) as HTMLInputElement;
    const amountInput = screen.getByLabelText(/Amount in/i) as HTMLInputElement;
    const categorySelect = screen.getByRole('combobox') as HTMLSelectElement;
    const submitButton = screen.getByRole('button', { name: /Add Expense/i });

    await userEvent.type(descriptionInput, 'Dinner at local restaurant');
    await userEvent.clear(amountInput);
    await userEvent.type(amountInput, '45.5');

    // select category
    await userEvent.selectOptions(categorySelect, '1');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddExpense).toHaveBeenCalled();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/expenses/1');
  });

  it('shows budget warning when the new expense exceeds budget', async () => {
    // Override budget to a small value to trigger warning
    vi.mocked(require('../../../hooks/useBudget').useBudget).mockReturnValueOnce({ budget: { totalBudget: 10 }, fetchBudget: mockFetchBudget });

    renderCreateExpense();

    const amountInput = screen.getByLabelText(/Amount in/i) as HTMLInputElement;

    await userEvent.clear(amountInput);
    await userEvent.type(amountInput, '100');

    // Warning is rendered when amount > budget
    await waitFor(() => {
      expect(screen.getByText(/Warning: This will exceed your budget!/i)).toBeInTheDocument();
    });
  });
});
