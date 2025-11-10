import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import EditBudget from '../../../components/budget/EditBudget';
import { mockBudget } from '../../mocks/factories';
import '@testing-library/jest-dom';

const mockUseBudget = vi.fn();
const mockNavigate = vi.fn();
const mockParams = { tripId: '1', budgetId: '100' };

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => mockUseBudget()
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

const defaultBudgetHook = {
  budget: null,
  fetchBudget: vi.fn(),
  updateBudget: vi.fn(),
  removeBudget: vi.fn(),
  loading: false,
  error: null
};

const renderEditBudget = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <EditBudget theme={theme} />
    </BrowserRouter>
  );
};

describe('EditBudget Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseBudget.mockReturnValue(defaultBudgetHook);
  });

  describe('Rendering', () => {
    it('should show "No budget found" message when budget is null', () => {
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: null
      });

      renderEditBudget();
      
      expect(screen.getByText(/no budget found for this trip/i)).toBeInTheDocument();
    });

    it('should render edit budget form when budget exists', () => {
      const existingBudget = mockBudget({ tripId: 1, totalBudget: 1000, currency: 'USD' });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget();
      
      expect(screen.getByText('Edit Budget')).toBeInTheDocument();
      expect(screen.getByRole('spinbutton')).toBeInTheDocument();
      expect(screen.getByRole('combobox')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete budget/i })).toBeInTheDocument();
    });

    it('should populate form with existing budget data', async () => {
      const existingBudget = mockBudget({
        tripId: 1,
        totalBudget: 2500,
        currency: 'EUR'
      });
      
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget();

      await waitFor(() => {
        expect(screen.getByRole('spinbutton')).toHaveValue(2500);
      });
      
      await waitFor(() => {
        expect(screen.getByRole('combobox')).toHaveValue('EUR');
      });
    });
  });

  describe('Form Interactions', () => {
    it('should handle budget input changes', async () => {
      const existingBudget = mockBudget({ tripId: 1, totalBudget: 1000 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });
      renderEditBudget();
      const budgetInput = screen.getByRole('spinbutton');
      fireEvent.change(budgetInput, { target: { value: '3000' } });
      await waitFor(() => {
        expect(budgetInput).toHaveValue(3000);
      });
    });

    it('should handle currency selection', async () => {
      const existingBudget = mockBudget({ tripId: 1, currency: 'USD' });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });
      renderEditBudget();
      const currencySelect = screen.getByRole('combobox');
      fireEvent.change(currencySelect, { target: { value: 'GBP' } });
      await waitFor(() => {
        expect(currencySelect).toHaveValue('GBP');
      });
    });

    it('should call updateBudget on form submission', async () => {
      const updateBudgetMock = vi.fn().mockResolvedValue(mockBudget());
      const fetchBudgetMock = vi.fn();
      const existingBudget = mockBudget({ tripId: 1, totalBudget: 1000, currency: 'USD' });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget,
        updateBudget: updateBudgetMock,
        fetchBudget: fetchBudgetMock
      });
      renderEditBudget();
      const budgetInput = screen.getByRole('spinbutton');
      fireEvent.change(budgetInput, { target: { value: '2000' } });
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(updateBudgetMock).toHaveBeenCalledWith(1, {
          totalBudget: 2000,
          currency: 'USD'
        });
      });
      expect(fetchBudgetMock).toHaveBeenCalledWith(1);
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should handle cancel navigation', () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget();
      
      fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
      
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  describe('Delete Functionality', () => {
    it('should show confirmation dialog when delete button is clicked', async () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget();
      
      fireEvent.click(screen.getByRole('button', { name: /delete budget/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/are you sure you want to delete this budget/i)).toBeInTheDocument();
      });
      
      expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
      const cancelButtons = screen.getAllByRole('button', { name: /cancel/i });
      expect(cancelButtons.length).toBeGreaterThan(1);
    });

    it('should call removeBudget when delete is confirmed', async () => {
      const removeBudgetMock = vi.fn().mockResolvedValue(undefined);
      const existingBudget = mockBudget({ tripId: 1 });

      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget,
        removeBudget: removeBudgetMock
      });

      renderEditBudget();
      
      // Click delete button
      fireEvent.click(screen.getByRole('button', { name: /delete budget/i }));
      
      // Wait for confirmation dialog
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
      });
      
      // Click delete confirm button
      fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));

      await waitFor(() => {
        expect(removeBudgetMock).toHaveBeenCalledWith(1);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should close confirmation dialog when cancel is clicked', async () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget();
      
      // Open confirmation dialog
      fireEvent.click(screen.getByRole('button', { name: /delete budget/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/are you sure you want to delete this budget/i)).toBeInTheDocument();
      });
      
      // Click cancel in dialog
      const cancelButtons = screen.getAllByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButtons[1]); // Second cancel button (in dialog)

      await waitFor(() => {
        expect(screen.queryByText(/are you sure you want to delete this budget/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Data Loading', () => {
    it('should fetch budget on mount', () => {
      const fetchBudgetMock = vi.fn();
      const existingBudget = mockBudget({ tripId: 1 });
      
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget,
        fetchBudget: fetchBudgetMock
      });

      renderEditBudget();

      expect(fetchBudgetMock).toHaveBeenCalledWith(1);
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget('light');
      
      expect(screen.getByText('Edit Budget')).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });

      renderEditBudget('dark');
      
      expect(screen.getByText('Edit Budget')).toBeInTheDocument();
    });
  });
});
