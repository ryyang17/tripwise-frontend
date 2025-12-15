import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CategoryManager from '../../../components/expenses/CategoryManager';
import '@testing-library/jest-dom';

// Mocks
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

const mockFetchCategories = vi.fn();
const mockDeactivateCategory = vi.fn().mockResolvedValue(undefined);

vi.mock('../../../hooks/useExpenseCategory', () => ({
  useExpenseCategory: () => ({
    categories: [
      { categoryId: 1, categoryName: 'Food', categoryDescription: 'Meals', isActive: true, createdDate: new Date().toISOString() },
      { categoryId: 2, categoryName: 'Transport', categoryDescription: '', isActive: false, createdDate: new Date().toISOString() }
    ],
    fetchCategories: mockFetchCategories,
    deactivateCategory: mockDeactivateCategory,
    loading: false
  })
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

const renderCategoryManager = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CategoryManager theme={theme} />
    </BrowserRouter>
  );
};

describe('CategoryManager Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and categories list', async () => {
    renderCategoryManager();

    expect(screen.getByText(/Expense Categories/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Food/i)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText(/Transport/i)).toBeInTheDocument();
    });
  });

  it('filters categories and deactivates an active category', async () => {
    renderCategoryManager();

    // Click 'Active' filter to ensure active categories visible
    const activeBtn = screen.getByRole('button', { name: /Active/i });
    await userEvent.click(activeBtn);

    // Deactivate the active category via trash button
    const deactivateButtons = screen.getAllByTitle(/Deactivate category/i);
    expect(deactivateButtons.length).toBeGreaterThan(0);
    await userEvent.click(deactivateButtons[0]);

    // Confirm modal appears and deactivate is called when confirming
    await waitFor(() => {
      expect(screen.getByText(/Deactivate Category/i)).toBeInTheDocument();
    });

    const confirmBtn = screen.getByRole('button', { name: /Deactivate/i });
    await userEvent.click(confirmBtn);

    await waitFor(() => {
      expect(mockDeactivateCategory).toHaveBeenCalled();
    });
  });
});
