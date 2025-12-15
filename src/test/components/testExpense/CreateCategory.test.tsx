import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CreateCategory from '../../../components/expenses/CreateCategory';
import '@testing-library/jest-dom';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

const mockCreateCategory = vi.fn().mockResolvedValue(undefined);

vi.mock('../../../hooks/useExpenseCategory', () => ({
  useExpenseCategory: () => ({
    createCategory: mockCreateCategory
  })
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

const renderCreateCategory = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CreateCategory theme={theme} />
    </BrowserRouter>
  );
};

describe('CreateCategory Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and form fields', () => {
    renderCreateCategory();

    expect(screen.getByText(/Create Expense Category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category Name/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Category/i })).toBeInTheDocument();
  });

  it('submits the form and navigates to /categories', async () => {
    renderCreateCategory();

    const nameInput = screen.getByLabelText(/Category Name/i) as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /Create Category/i });

    await userEvent.type(nameInput, 'Food');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateCategory).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/categories');
    });
  });
});
