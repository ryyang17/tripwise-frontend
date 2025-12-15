import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { renderWithProviders } from '../../utils';
import Profile from '../../../components/user/Profile';
import '@testing-library/jest-dom';
import type { UserProfile } from '../../../types';

// Mock hooks
const mockNavigate = vi.fn();
const mockUser: UserProfile = {
  userId: 1,
  username: 'testuser',
  email: 'test@example.com',
  name: 'Test User',
  bio: 'Test bio',
  location: 'USA',
  currency: 'USD',
  joinDate: '2024-01-01',
  favoriteDestination: 'Paris',
  travelStyle: 'Adventure',
  notifications: true
};

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock('../../hooks/useUser', () => ({
  useUser: () => ({
    user: mockUser,
    loading: false,
    error: null,
    updateUserProfile: vi.fn()
  })
}));

vi.mock('../../hooks/useCurrency', () => ({
  useCurrency: () => ({
    updatePreferredCurrency: vi.fn(),
    getCurrencyInfo: vi.fn(() => ({ symbol: '$', name: 'US Dollar' }))
  })
}));

vi.mock('../common/CurrencySelector', () => ({
  default: () => <div>CurrencySelector</div>
}));

const renderProfile = (theme: 'dark' | 'light' = 'light', userId = 1, trips: any[] = []) => {
  return render(
    <BrowserRouter>
      <Profile userId={userId} trips={trips} theme={theme} />
    </BrowserRouter>
  );
};

describe('Profile Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderProfile();
      expect(screen.getByText(/Profile Details/i)).toBeInTheDocument();
    });

    it('should display user information', () => {
      renderProfile();
      expect(screen.getByText(/Favorite Destination/i)).toBeInTheDocument();
      // You can add more assertions for other visible fields if needed
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderProfile('light');
      expect(screen.getByText(/Profile Details/i)).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderProfile('dark');
      expect(screen.getByText(/Profile Details/i)).toBeInTheDocument();
    });
  });
});
