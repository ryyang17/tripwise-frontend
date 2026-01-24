import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CreateBudget from '../../../components/budget/CreateBudget';
import { mockBudget } from '../../mocks/factories';
import '@testing-library/jest-dom';

// Mock the hooks
const mockUseBudget = vi.fn();
const mockNavigate = vi.fn();
const mockParams = { tripId: '1' };

// Mock auth context to avoid needing AuthProvider wrapper
const mockUseAuth = vi.fn();

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}));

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
  addBudget: vi.fn(),
  updateBudget: vi.fn(),
  fetchBudget: vi.fn(),
  loading: false,
  error: null
};

const defaultAuthHook = {
  authenticated: true,
  user: { username: 'test', userId: 1 },
  isValidating: false,
  login: vi.fn(),
  logout: vi.fn(),
  validate: vi.fn().mockResolvedValue(true)
};

const renderCreateBudget = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CreateBudget theme={theme} />
    </BrowserRouter>
  );
};

describe('CreateBudget Component - Fixed Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseBudget.mockReturnValue(defaultBudgetHook);
    mockUseAuth.mockReturnValue(defaultAuthHook);
  });

  describe('Rendering and Accessibility', () => {
    // Doel: verifieer dat alle belangrijke UI-elementen en accessibility-roles aanwezig zijn.
    // Demo: highlight titel, number input, select en knoppen; leg kort het belang van roles uit.
    it('should render the budget setup form', () => {
      renderCreateBudget();
      
      expect(screen.getByText('Budget Setup')).toBeInTheDocument();
      expect(screen.getByRole('spinbutton')).toBeInTheDocument(); // number input
      expect(screen.getByRole('combobox')).toBeInTheDocument(); // select
      expect(screen.getByRole('button', { name: /create budget/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    // Doel: controleer dat bij een bestaand budget de knoptekst verandert naar "Update".
    // Demo: leg uit dat de hook state het verschil bepaalt en waarom we `waitFor` gebruiken.
    it('should show different button text for update vs create', () => {
      const existingBudget = mockBudget({ tripId: 1 });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget
      });
      renderCreateBudget();
      // Wait for effects to run and button to update
      return waitFor(() => {
        expect(screen.getByRole('button', { name: /update budget/i })).toBeInTheDocument();
      });
    });
  });

  describe('Form Interactions', () => {
    // Doel: controleer two-way binding van het budget-veld (string -> number conversion).
    // Demo: laat change event zien en dat de waarde numeriek wordt opgeslagen.
    it('should handle budget input changes', async () => {
      renderCreateBudget();
      
      const budgetInput = screen.getByRole('spinbutton');
      fireEvent.change(budgetInput, { target: { value: '1500' } });
      
      await waitFor(() => {
        expect(budgetInput).toHaveValue(1500);
      });
    });

    // Doel: controleer dat het select-element de valuta wijzigt.
    // Demo: toon `name` attribuut en `handleChange` logica.
    it('should handle currency selection', async () => {
      renderCreateBudget();
      
      const currencySelect = screen.getByRole('combobox');
      fireEvent.change(currencySelect, { target: { value: 'EUR' } });
      
      await waitFor(() => {
        expect(currencySelect).toHaveValue('EUR');
      });
    });

    // Doel: test de create-flow: `addBudget` wordt met juiste args aangeroepen, daarna `fetchBudget` en navigatie.
    // Demo: controleer mock calls en argumenten; leg async/waitFor uit.
    it('should call addBudget on form submission for new budget', async () => {
      const addBudgetMock = vi.fn().mockResolvedValue(mockBudget());
      const fetchBudgetMock = vi.fn();
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        addBudget: addBudgetMock,
        fetchBudget: fetchBudgetMock
      });
      renderCreateBudget();
      // Fill form
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2000' } });
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'EUR' } });
      // Submit
      fireEvent.click(screen.getByRole('button', { name: /create budget/i }));
      await waitFor(() => {
        expect(addBudgetMock).toHaveBeenCalledWith(1, {
          totalBudget: 2000,
          currency: 'EUR'
        });
      });
      await waitFor(() => {
        expect(fetchBudgetMock).toHaveBeenCalledWith(1);
      });
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    // Doel: test de update-flow voor een bestaand budget: `updateBudget` + `fetchBudget`.
    // Demo: leg het verschil uit tussen create vs update op basis van `budget` presence.
    it('should call updateBudget for existing budget', async () => {
      const updateBudgetMock = vi.fn().mockResolvedValue(mockBudget());
      const fetchBudgetMock = vi.fn();
      const existingBudget = mockBudget({ tripId: 1, totalBudget: 1000, currency: 'USD' });
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        budget: existingBudget,
        updateBudget: updateBudgetMock,
        fetchBudget: fetchBudgetMock
      });
      renderCreateBudget();
      // Wait for effects to run and button to update
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /update budget/i })).toBeInTheDocument();
      });
      // Submit (should update existing)
      fireEvent.click(screen.getByRole('button', { name: /update budget/i }));
      await waitFor(() => {
        expect(updateBudgetMock).toHaveBeenCalledWith(1, {
          totalBudget: 1000,
          currency: 'USD'
        });
      });
      await waitFor(() => {
        expect(fetchBudgetMock).toHaveBeenCalledWith(1);
      });
    });

    // Doel: bevestig dat de Cancel-knop navigatie uitvoert naar `/dashboard`.
    // Demo: toon de onClick handler en waarom we mocken van `useNavigate`.
    it('should handle navigation on cancel', () => {
      renderCreateBudget();
      
      fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
      
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  describe('API Error Scenarios', () => {
    // Doel: zorg dat component niet crasht bij API-fouten en nog steeds renderbaar blijft.
    // Demo: simuleer rejected promise en toon foutafhandeling in `handleSubmit`.
    it('should handle API errors gracefully', async () => {
      const addBudgetMock = vi.fn().mockRejectedValue(new Error('API Error'));
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        addBudget: addBudgetMock
      });
      renderCreateBudget();
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '1000' } });
      fireEvent.click(screen.getByRole('button', { name: /create budget/i }));
      await waitFor(() => {
        expect(addBudgetMock).toHaveBeenCalled();
      });
      // Component should still be functional after error
      expect(screen.getByText('Budget Setup')).toBeInTheDocument();
    });

    // Doel: controleer loading UI: knop disabled en tekst tijdens submit; herstel na resolve.
    // Demo: gebruik hangende promise en resolve deze tijdens de test.
    it('should handle loading state', async () => {
      let resolvePromise: (value: any) => void;
      const addBudgetPromise = new Promise(resolve => {
        resolvePromise = resolve;
      });
      const addBudgetMock = vi.fn().mockReturnValue(addBudgetPromise);
      const fetchBudgetMock = vi.fn().mockResolvedValue(undefined);
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        addBudget: addBudgetMock,
        fetchBudget: fetchBudgetMock
      });
      renderCreateBudget();
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '1000' } });
      const submitButton = screen.getByRole('button', { name: /create budget/i });
      fireEvent.click(submitButton);
      // Button should be disabled during submission
      await waitFor(() => {
        expect(submitButton).toBeDisabled();
      });
      // Button text should show 'Saving...' during submission
      await waitFor(() => {
        expect(submitButton).toHaveTextContent('Saving... Budget');
      });
      // Resolve promise
      resolvePromise!(mockBudget());
      // Button should be enabled again and text should revert
      await waitFor(() => {
        expect(submitButton).not.toBeDisabled();
      });
      await waitFor(() => {
        expect(submitButton).toHaveTextContent('Create Budget');
      });
    });
  });

  describe('Data Loading', () => {
    // Doel: verifieer dat `fetchBudget` bij mount wordt aangeroepen met `tripId`.
    // Demo: leg useEffect uit en waarom fetch direct bij render gebeurt.
    it('should fetch budget on mount', () => {
      const fetchBudgetMock = vi.fn();
      mockUseBudget.mockReturnValue({
        ...defaultBudgetHook,
        fetchBudget: fetchBudgetMock
      });
      renderCreateBudget();
      return waitFor(() => {
        expect(fetchBudgetMock).toHaveBeenCalledWith(1);
      });
    });

    // Doel: check dat bestaande budgetwaarden de form voorinvullen (prefill).
    // Demo: toon tweede useEffect die form state set op basis van `budget`.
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
      renderCreateBudget();
      await waitFor(() => {
        expect(screen.getByRole('spinbutton')).toHaveValue(2500);
      });
      await waitFor(() => {
        expect(screen.getByRole('combobox')).toHaveValue('EUR');
      });
    });
  });

  describe('Input Validation', () => {
    // Doel: controleer HTML-validatie attributen (`required`, `min`, `type`) op input.
    // Demo: benadruk voordeel van native validation voor UX en tests.
    it('should have proper form validation attributes', () => {
      renderCreateBudget();
      
      const budgetInput = screen.getByRole('spinbutton');
      
      expect(budgetInput).toHaveAttribute('required');
      expect(budgetInput).toHaveAttribute('min', '0');
      expect(budgetInput).toHaveAttribute('type', 'number');
    });

    // Doel: bevestig dat alle valuta-opties (USD, EUR, GBP) in de select aanwezig zijn.
    // Demo: noem dat opties momenteel hard-coded zijn en eventueel uit constants kunnen komen.
    it('should have currency options', () => {
      renderCreateBudget();
      
      expect(screen.getByRole('option', { name: 'USD' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'EUR' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'GBP' })).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    // Doel: controleer dat component rendert met `theme='light'` en UI-elementen zichtbaar zijn.
    // Demo: vergelijk kort met dark theme om styling-ondersteuning aan te tonen.
    it('should render with light theme', () => {
      renderCreateBudget('light');
      
      expect(screen.getByText('Budget Setup')).toBeInTheDocument();
      expect(screen.getByRole('spinbutton')).toBeInTheDocument();
      expect(screen.getByRole('combobox')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create budget/i })).toBeInTheDocument();
    });

    // Doel: controleer rendering met `theme='dark'` en dat elementen nog steeds aanwezig zijn.
    // Demo: laat visuele verschillen in classes zien (bg/text colors).
    it('should render with dark theme', () => {
      renderCreateBudget('dark');
      
      expect(screen.getByText('Budget Setup')).toBeInTheDocument();
      expect(screen.getByRole('spinbutton')).toBeInTheDocument();
      expect(screen.getByRole('combobox')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create budget/i })).toBeInTheDocument();
    });
  });
});