import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ExpenseList from '../../../components/expenses/ExpenseList';
import '@testing-library/jest-dom';

// Hoist mock functions to module scope
const mockNavigate = vi.fn();
const mockParams = { id: '1' };
const mockFetchExpenses = vi.fn();
const mockDeleteExpense = vi.fn();
const mockFetchBudget = vi.fn();

// Mock window.confirm to prevent blocking
global.window.confirm = vi.fn().mockReturnValue(false);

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
    loading: false,
    error: null,
    addExpense: vi.fn(),
    updateExpense: vi.fn()
  })
}));

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({
    budget: null,
    fetchBudget: mockFetchBudget,
    loading: false,
    error: null,
    addBudgetHandler: vi.fn(),
    updateBudgetHandler: vi.fn(),
    removeBudgetHandler: vi.fn()
  })
}));

vi.mock('../../../hooks/useCurrency', () => ({
  useCurrency: () => ({
    preferredCurrency: 'USD',
    formatCurrency: (amount: number, currency?: string) => `$${amount}`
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
    // 设置 mock 函数返回 resolved promise，避免挂起
    mockFetchExpenses.mockResolvedValue(undefined);
    mockDeleteExpense.mockResolvedValue(undefined);
    mockFetchBudget.mockResolvedValue(undefined);
  });
  
  afterEach(() => {
    cleanup();
  });

  describe('Rendering', () => {
    it('should render without crashing', async () => {
      const { container } = renderExpenseList();
      
      expect(container).toBeInTheDocument();
    });

    it('should call fetchExpenses on mount', async () => {
      renderExpenseList();
      
      expect(mockFetchExpenses).toHaveBeenCalled();
      expect(mockFetchBudget).toHaveBeenCalledWith(1);
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', async () => {
      const { container } = renderExpenseList('light');
      
      expect(container).toBeInTheDocument();
    });

    it('should render with dark theme', async () => {
      const { container } = renderExpenseList('dark');
      
      expect(container).toBeInTheDocument();
    });
  });
});
