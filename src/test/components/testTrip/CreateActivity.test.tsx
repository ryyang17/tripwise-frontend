import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CreateActivity from '../../../components/trips/CreateActivity';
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

const mockAddActivity = vi.fn().mockResolvedValue({ activityId: 99 });

vi.mock('../../../hooks/useItinerary', () => ({
  useItinerary: (tripId: number) => ({
    addActivity: mockAddActivity,
    activities: [],
    removeActivity: vi.fn(),
    loading: false,
    error: null
  })
}));

vi.mock('../../../hooks/useTrip', () => ({
  useSingleTrip: (tripId: number) => ({
    trip: { tripId: 1, tripName: 'Test Trip', startDate: '2024-01-01', endDate: '2024-01-10', destination: 'Test Destination' },
    loading: false,
    error: null
  })
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ user: { userId: 1 } })
}));

vi.mock('../../../hooks/useBudget', () => ({
  useBudget: () => ({ budget: { currency: 'USD', totalBudget: 1000 }, fetchBudget: vi.fn() })
}));

// Mock map
vi.mock('../../../components/maps/LeafletMapComponent', () => ({
  __esModule: true,
  default: (props: any) => <div data-testid="leaflet-mock">MapMock</div>
}));

const renderCreateActivity = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CreateActivity theme={theme} />
    </BrowserRouter>
  );
};

describe('CreateActivity Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders header and form fields', () => {
    renderCreateActivity();

    expect(screen.getByText(/Add Activity/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Activity Name/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Activity/i })).toBeInTheDocument();
  });

  it('submits the form and navigates to itinerary', async () => {
    renderCreateActivity();

    const nameInput = screen.getByLabelText(/Activity Name/i) as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /Add Activity/i });

    await userEvent.type(nameInput, 'New Test Activity');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockAddActivity).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/itinerary/1', { replace: true });
    });
  });
});
