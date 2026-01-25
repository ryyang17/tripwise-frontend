import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CreateBudget from '../../../components/budget/CreateBudget';
import '@testing-library/jest-dom';

// Local helper to create budget objects used by tests
const mockBudget = ({ tripId = 1, totalBudget = 1000, currency = 'USD' } = {}) => ({
  tripId,
  totalBudget,
  currency,
  trip: { tripId }
});

// Mocks
const mockUseBudget = vi.fn();
const mockUseAuth = vi.fn();
const mockNavigate = vi.fn();
const mockParams = { tripId: '1' };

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

describe('CreateBudget Component - Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseBudget.mockReturnValue(defaultBudgetHook);
    mockUseAuth.mockReturnValue(defaultAuthHook);
  });

  it('renders the form elements', () => {
    renderCreateBudget();

    expect(screen.getByText('Budget Setup')).toBeInTheDocument();
    expect(screen.getByRole('spinbutton')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create budget/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('prefills form when existing budget is provided', async () => {
    const existing = mockBudget({ tripId: 1, totalBudget: 2500, currency: 'EUR' });
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, budget: existing });

    renderCreateBudget();

    await waitFor(() => expect(screen.getByRole('spinbutton')).toHaveValue(2500));
    expect(screen.getByRole('combobox')).toHaveValue('EUR');
  });

  it('calls addBudget on create and navigates after success', async () => {
    const addBudgetMock = vi.fn().mockResolvedValue(mockBudget());
    const fetchBudgetMock = vi.fn();
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, addBudget: addBudgetMock, fetchBudget: fetchBudgetMock });

    renderCreateBudget();

    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2000' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'EUR' } });
    fireEvent.click(screen.getByRole('button', { name: /create budget/i }));

    await waitFor(() => expect(addBudgetMock).toHaveBeenCalledWith(1, { totalBudget: 2000, currency: 'EUR' }));
    await waitFor(() => expect(fetchBudgetMock).toHaveBeenCalledWith(1));
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('calls updateBudget when budget exists', async () => {
    const updateBudgetMock = vi.fn().mockResolvedValue(mockBudget());
    const fetchBudgetMock = vi.fn();
    const existing = mockBudget({ tripId: 1, totalBudget: 1000, currency: 'USD' });
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, budget: existing, updateBudget: updateBudgetMock, fetchBudget: fetchBudgetMock });

    renderCreateBudget();

    const updateButton = await screen.findByRole('button', { name: /update budget/i });
    fireEvent.click(updateButton);

    await waitFor(() => expect(updateBudgetMock).toHaveBeenCalledWith(1, { totalBudget: 1000, currency: 'USD' }));
    await waitFor(() => expect(fetchBudgetMock).toHaveBeenCalledWith(1));
  });

  it('shows loading state during submit', async () => {
    let resolvePromise: (v?: any) => void;
    const pending = new Promise(resolve => { resolvePromise = resolve; });
    const addBudgetMock = vi.fn().mockReturnValue(pending);
    const fetchBudgetMock = vi.fn().mockResolvedValue(undefined);
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, addBudget: addBudgetMock, fetchBudget: fetchBudgetMock });

    renderCreateBudget();
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '1000' } });
    const submit = screen.getByRole('button', { name: /create budget/i });
    fireEvent.click(submit);

    await waitFor(() => expect(submit).toBeDisabled());
    await waitFor(() => expect(submit).toHaveTextContent('Saving... Budget'));

    resolvePromise!(mockBudget());

    await waitFor(() => expect(submit).not.toBeDisabled());
    await waitFor(() => expect(submit).toHaveTextContent('Create Budget'));
  });

  it('handles API errors without crashing', async () => {
    const addBudgetMock = vi.fn().mockRejectedValue(new Error('API Error'));
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, addBudget: addBudgetMock });

    renderCreateBudget();
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: /create budget/i }));

    await waitFor(() => expect(addBudgetMock).toHaveBeenCalled());
    expect(screen.getByText('Budget Setup')).toBeInTheDocument();
  });

  it('fetches budget on mount', () => {
    const fetchBudgetMock = vi.fn();
    mockUseBudget.mockReturnValue({ ...defaultBudgetHook, fetchBudget: fetchBudgetMock });

    renderCreateBudget();
    return waitFor(() => expect(fetchBudgetMock).toHaveBeenCalledWith(1));
  });

  it('navigates to dashboard on cancel', () => {
    renderCreateBudget();
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('has validation attributes and currency options', () => {
    renderCreateBudget();
    const budgetInput = screen.getByRole('spinbutton');
    expect(budgetInput).toHaveAttribute('required');
    expect(budgetInput).toHaveAttribute('min', '0');
    expect(budgetInput).toHaveAttribute('type', 'number');

    expect(screen.getByRole('option', { name: 'USD' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'EUR' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'GBP' })).toBeInTheDocument();
  });

  it('renders with light theme', () => {
    renderCreateBudget('light');
    expect(screen.getByText('Budget Setup')).toBeInTheDocument();
  });

  it('renders with dark theme', () => {
    renderCreateBudget('dark');
    expect(screen.getByText('Budget Setup')).toBeInTheDocument();
  });
});