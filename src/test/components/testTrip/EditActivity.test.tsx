import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import EditActivity from '../../../components/trips/EditActivity';
import '@testing-library/jest-dom';

// Mock hooks and dependencies
const mockNavigate = vi.fn();
const mockParams = { id: '1', activityId: '1' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams
  };
});

// Mock useItinerary hook
const mockActivities = [
  {
    activityId: 1,
    tripId: 1,
    name: 'Test Activity',
    description: 'Test Description',
    date: '2024-01-01',
    time: '10:00',
    location: { name: 'Test Location', lat: 0, lng: 0 },
    estimatedCost: 100
  }
];

const mockEditActivity = vi.fn().mockResolvedValue(undefined);
const mockRemoveActivity = vi.fn().mockResolvedValue(undefined);

vi.mock('../../../hooks/useItinerary', () => ({
  useItinerary: () => ({
    activities: mockActivities,
    editActivity: mockEditActivity,
    removeActivity: mockRemoveActivity,
    loading: false,
    error: null
  })
}));

// Mock useSingleTrip hook
vi.mock('../../../hooks/useTrip', () => ({
  useSingleTrip: () => ({
    trip: {
      tripId: 1,
      tripName: 'Test Trip',
      startDate: '2024-01-01',
      endDate: '2024-01-10',
      destination: 'Test Destination'
    },
    loading: false,
    error: null
  })
}))

// Mock AuthContext
vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

// Mock budget hook
vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({ budget: { currency: 'USD', totalBudget: 1000 }, fetchBudget: vi.fn() })
}));

// Mock the map component to avoid heavy Leaflet rendering in tests
vi.mock('../../../components/maps/LeafletMapComponent', () => ({
  __esModule: true,
  default: (props: any) => <div data-testid="leaflet-mock">MapMock</div>
}));

const renderEditActivity = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <EditActivity theme={theme} />
    </BrowserRouter>
  );
};

describe('EditActivity Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderEditActivity();
      
      // The component should render the activity name
      expect(screen.getByDisplayValue('Test Activity')).toBeInTheDocument();
    });

    it('should render main UI elements', () => {
      renderEditActivity();
      
      // TODO: Add assertions for key UI elements
      // Example: expect(screen.getByText(/some text/i)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should handle form submission', async () => {
      renderEditActivity();

      const nameInput = screen.getByLabelText(/Activity Name/i) as HTMLInputElement;
      const submitButton = screen.getByRole('button', { name: /Save Changes/i });

      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, 'Updated Activity');

      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockEditActivity).toHaveBeenCalledWith(
          1,
          expect.objectContaining({
            name: 'Updated Activity',
            activityId: 1,
            tripId: 1
          })
        );
      });
      
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/itinerary/1');
      });
    });
  });

  describe('Data Loading', () => {
    it('should fetch and display data', async () => {
      renderEditActivity();

      await waitFor(() => {
        expect(screen.queryByText(/Loading activity.../i)).not.toBeInTheDocument();
      });
    });
  });


  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderEditActivity('light');
      
      expect(screen.getByDisplayValue('Test Activity')).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderEditActivity('dark');
      
      expect(screen.getByDisplayValue('Test Activity')).toBeInTheDocument();
    });
  });
});
