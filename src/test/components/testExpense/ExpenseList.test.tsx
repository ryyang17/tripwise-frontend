import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ExpenseList from '../../../components/expenses/ExpenseList';
import '@testing-library/jest-dom';


// Mock hooks and dependencies
const mockNavigate = vi.fn();
const mockParams = { id: '1' };
const mockFetchExpenses = vi.fn();
const mockDeleteExpense = vi.fn();
const mockFetchBudget = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

vi.mock('../../../hooks/useExpense', () => ({
  useExpense: () => ({
    expenses: [],
    fetchExpenses: mockFetchExpenses,
    deleteExpense: mockDeleteExpense,
    loading: false
  })
}));

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({
    budget: null,
    fetchBudget: mockFetchBudget
  })
}));

vi.mock('../../../hooks/useCurrency', () => ({
  useCurrency: () => ({
    preferredCurrency: 'USD',
    formatCurrency: (amount: number) => `$${amount}`
  })
}));

vi.mock('../../../services/pdfExportService', () => ({
  PDFExportService: {
    exportExpensesToPDF: vi.fn()
  }
}));

const renderExpenseList = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <ExpenseList theme={theme} />
    </BrowserRouter>
  );
};

describe('ExpenseList Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderExpenseList();
      
      expect(document.body).toBeInTheDocument();
    });

    it('should call fetchExpenses on mount', () => {
      renderExpenseList();
      
      expect(mockFetchExpenses).toHaveBeenCalled();
      expect(mockFetchBudget).toHaveBeenCalledWith(1);
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderExpenseList('light');
      
      expect(document.body).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderExpenseList('dark');
      
      expect(document.body).toBeInTheDocument();
    });
  });
});
