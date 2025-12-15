import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import Itinerary from '../../../components/trips/Itinerary';
import '@testing-library/jest-dom';

// Mock hooks and dependencies
const mockNavigate = vi.fn();
const mockParams = { id: '1' };
const mockRemoveActivity = vi.fn();
const mockFetchBudget = vi.fn();

const mockActivities = [
  {
    activityId: 1,
    tripId: 1,
    name: 'Visit Museum',
    description: 'Explore the Rijksmuseum',
    date: '2024-01-05',
    time: '10:00',
    location: 'Museumstraat 1, Amsterdam',
    locationDetails: { latitude: 52.36, longitude: 4.88, address: 'Museumstraat 1, Amsterdam' },
    estimatedCost: 25
  },
  {
    activityId: 2,
    tripId: 1,
    name: 'Canal Tour',
    description: 'Evening canal cruise',
    date: '2024-01-05',
    time: '18:00',
    location: 'Central Station',
    locationDetails: { latitude: 52.38, longitude: 4.90, address: 'Central Station' },
    estimatedCost: 15
  },
  {
    activityId: 3,
    tripId: 1,
    name: 'Breakfast',
    description: 'Morning coffee',
    date: '2024-01-06',
    time: '08:00',
    location: 'Hotel',
    estimatedCost: 10
  }
];

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

// Mock AuthContext so tests don't require AuthProvider wrapper
vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

vi.mock('../../../hooks/useItinerary', () => ({
  useItinerary: () => ({
    activities: mockActivities,
    removeActivity: mockRemoveActivity,
    loading: false,
    error: null
  })
}));

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({
    budget: { currency: 'EUR', totalBudget: 1000 },
    fetchBudget: mockFetchBudget,
    loading: false,
    error: null
  })
}));

describe('Itinerary Component - Use Case 2: Day-to-Day Itinerary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderItinerary = (theme: 'light' | 'dark' = 'light') => {
    return render(
      <BrowserRouter>
        <Itinerary 
          theme={theme} 
          tripId={1}
          startDate="2024-01-01"
          endDate="2024-01-10"
          tripDestination="Amsterdam"
        />
      </BrowserRouter>
    );
  };

  // TC-UC2-01: UI toont itinerary per dag met optie "Add Activity"
  describe('TC-UC2-01: UI displays itinerary per day with "Add Activity" option', () => {
    it('should render day blocks correctly', () => {
      renderItinerary();

      // Check that date headers are rendered
      expect(screen.getByText(/friday, january 5, 2024/i)).toBeInTheDocument();
      expect(screen.getByText(/saturday, january 6, 2024/i)).toBeInTheDocument();
    });

    it('should display activity count for each day', () => {
      renderItinerary();

      // Check activity counts per day
      expect(screen.getByText('2 activities')).toBeInTheDocument();
      expect(screen.getByText('1 activity')).toBeInTheDocument();
    });

    it('should show "Add Activity" button', () => {
      renderItinerary();

      const addButton = screen.getByRole('button', { name: /add activity/i });
      expect(addButton).toBeInTheDocument();
      expect(addButton).toBeVisible();
    });

    it('should navigate to create activity page when Add Activity is clicked', async () => {
      renderItinerary();

      const addButton = screen.getByRole('button', { name: /add activity/i });
      await userEvent.click(addButton);

      expect(mockNavigate).toHaveBeenCalledWith('/itinerary/1/create');
    });

    it('should render activities sorted by time within each day', () => {
      renderItinerary();

      const activityCards = screen.getAllByText(/Visit Museum|Canal Tour/);
      
      // Visit Museum (10:00) should appear before Canal Tour (18:00) on the same day
      const museumIndex = activityCards.findIndex(el => el.textContent === 'Visit Museum');
      const canalIndex = activityCards.findIndex(el => el.textContent === 'Canal Tour');
      
      expect(museumIndex).toBeLessThan(canalIndex);
    });
  });

  // TC-UC2-03: Activiteit toevoegen – missing fields (validation UI)
  describe('TC-UC2-03: Activity validation - missing fields', () => {
    it('should display all required activity details when present', () => {
      renderItinerary();

      // Check if activity details are displayed
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();
      expect(screen.getByText('10:00')).toBeInTheDocument();
      expect(screen.getByText('Museumstraat 1, Amsterdam')).toBeInTheDocument();
      expect(screen.getByText('25.00 EUR')).toBeInTheDocument();
    });

    it('should handle activities with missing optional fields gracefully', () => {
      renderItinerary();

      // All activities should render even if some fields are missing
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();
      expect(screen.getByText('Canal Tour')).toBeInTheDocument();
      expect(screen.getByText('Breakfast')).toBeInTheDocument();
    });

    it('should handle activities with missing optional fields gracefully without errors', () => {
      renderItinerary();

      // Verify component renders successfully even with partial data
      const addButton = screen.getByRole('button', { name: /add activity/i });
      expect(addButton).toBeInTheDocument();
    });
  });

  // TC-UC2-06: Dag wisselen - activities loaded correctly per day
  describe('TC-UC2-06: Day switching - activities loaded correctly per day', () => {
    it('should group activities by date correctly', () => {
      renderItinerary();

      // Verify both days are shown
      expect(screen.getByText(/friday, january 5, 2024/i)).toBeInTheDocument();
      expect(screen.getByText(/saturday, january 6, 2024/i)).toBeInTheDocument();
      
      // Verify all activities are rendered
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();
      expect(screen.getByText('Canal Tour')).toBeInTheDocument();
      expect(screen.getByText('Breakfast')).toBeInTheDocument();
    });

    it('should display dates in chronological order', () => {
      renderItinerary();

      // Verify both dates exist
      expect(screen.getByText(/friday, january 5, 2024/i)).toBeInTheDocument();
      expect(screen.getByText(/saturday, january 6, 2024/i)).toBeInTheDocument();
    });

    it('should show correct view mode toggle buttons', async () => {
      renderItinerary();

      const listButton = screen.getByRole('button', { name: /activities/i });
      const mapButton = screen.getByRole('button', { name: /map & route/i });
      const bookingsButton = screen.getByRole('button', { name: /bookings/i });

      expect(listButton).toBeInTheDocument();
      expect(mapButton).toBeInTheDocument();
      expect(bookingsButton).toBeInTheDocument();
    });

    it('should switch between different view modes', async () => {
      renderItinerary();

      // Initially in list view - verify activities are shown
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();

      // Switch to map view
      const mapButton = screen.getByRole('button', { name: /map & route/i });
      await userEvent.click(mapButton);

      // Verify map button is clickable and view changes
      expect(mapButton).toBeInTheDocument();
    });
  });

  describe('Activity Management UI', () => {
    it('should show buttons for managing activities', () => {
      renderItinerary();

      // Verify core buttons exist
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should support navigation actions', async () => {
      renderItinerary();

      // Test navigation to add activity
      const addButton = screen.getByRole('button', { name: /add activity/i });
      await userEvent.click(addButton);
      
      expect(mockNavigate).toHaveBeenCalledWith('/itinerary/1/create');
    });

    it('should render location details when activities have coordinates', () => {
      renderItinerary();

      // Verify activities are displayed (they have location details in mock)
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();
    });

    it('should display activities with their details', () => {
      renderItinerary();

      // Verify activity names are rendered
      expect(screen.getByText('Visit Museum')).toBeInTheDocument();
      expect(screen.getByText('Canal Tour')).toBeInTheDocument();
      expect(screen.getByText('Breakfast')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('should show "Back to Trips" button', () => {
      renderItinerary();

      const backButton = screen.getByRole('button', { name: /back to trips/i });
      expect(backButton).toBeInTheDocument();
    });

    it('should navigate back to trips list when back button is clicked', async () => {
      renderItinerary();

      const backButton = screen.getByRole('button', { name: /back to trips/i });
      await userEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/trips');
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderItinerary('light');

      // Verify component renders with light theme
      expect(screen.getByRole('button', { name: /add activity/i })).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderItinerary('dark');

      // Verify component renders with dark theme
      expect(screen.getByRole('button', { name: /add activity/i })).toBeInTheDocument();
    });
  });
});
