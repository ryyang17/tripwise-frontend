import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import EditCategory from '../../../components/expenses/EditCategory';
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

const mockUpdateCategory = vi.fn().mockResolvedValue(undefined);
const mockFetchCategories = vi.fn();

vi.mock('../../../hooks/useExpenseCategory', () => ({
  useExpenseCategory: () => ({
    categories: [{ categoryId: 1, categoryName: 'Food', categoryDescription: 'Meals', isActive: true, createdDate: new Date().toISOString() }],
    fetchCategories: mockFetchCategories,
    updateCategory: mockUpdateCategory
  })
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

const renderEditCategory = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <EditCategory theme={theme} />
    </BrowserRouter>
  );
};

describe('EditCategory Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and form fields', async () => {
    renderEditCategory();
    expect(screen.getByText(/Edit Expense Category/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByLabelText(/Category Name/i)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Update Category/i })).toBeInTheDocument();
    });
  });

  it('submits the form and navigates back', async () => {
    renderEditCategory();

    const nameInput = screen.getByLabelText(/Category Name/i) as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /Update Category/i });

    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Groceries');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateCategory).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/categories');
    });
  });
});
