import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../utils';
import Dashboard from '../../components/Dashboard';
import '@testing-library/jest-dom';

// Mock child components
vi.mock('../../components/common/APICheck', () => ({
  default: () => <div>HealthCheck</div>
}));

vi.mock('../../components/bookings/BookingIntegration', () => ({
  default: () => <div>BookingIntegration</div>
}));

vi.mock('../../components/maps/RoutePlanner', () => ({
  default: () => <div>RoutePlanner</div>
}));

const mockToggleTheme = vi.fn();

const renderDashboard = (theme: 'dark' | 'light' = 'light', trips: any[] = [], budgets: any = null) => {
  return renderWithProviders(
    <Dashboard theme={theme} trips={trips} budgets={budgets} toggleTheme={mockToggleTheme} userId={1} />
  );
};

describe('Dashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderDashboard();
      
      expect(screen.getByText(/Welcome to Your Trip Planner/i)).toBeInTheDocument();
    });

    it('should display main heading and description', () => {
      renderDashboard();
      
      expect(screen.getByText(/Welcome to Your Trip Planner/i)).toBeInTheDocument();
      expect(screen.getByText(/Manage your trips effortlessly/i)).toBeInTheDocument();
    });

    it('should render navigation links', () => {
      renderDashboard();
      
      expect(screen.getByRole('link', { name: /View My Trips/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Plan a Trip/i })).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderDashboard('light');
      
      expect(screen.getByText(/Welcome to Your Trip Planner/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Dark Mode/i })).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderDashboard('dark');
      
      expect(screen.getByText(/Welcome to Your Trip Planner/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Light Mode/i })).toBeInTheDocument();
    });
  });
});
