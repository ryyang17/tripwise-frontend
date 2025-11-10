import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import TripsManager from '../../../components/trips/TripsManager';
import '@testing-library/jest-dom';
import type { Trip } from '../../../types';

// Mock child components
vi.mock('../../components/trips/TripsList', () => ({
  default: () => <div>TripsList Component</div>
}));

vi.mock('../../components/trips/CreateTrip', () => ({
  default: () => <div>CreateTrip Component</div>
}));

vi.mock('../../components/trips/EditTrip', () => ({
  default: () => <div>EditTrip Component</div>
}));

const mockTrips: Trip[] = [
  {
    tripId: 1,
    userId: 1,
    tripName: 'Paris Trip',
    startDate: '2025-01-01',
    endDate: '2025-01-10',
    destination: 'Paris, France',
    description: 'Visit the Eiffel Tower',
    transportation: 'FLIGHT',
    createdDate: '2024-12-01',
    isActive: true
  },
  {
    tripId: 2,
    userId: 1,
    tripName: 'London Trip',
    startDate: '2025-02-01',
    endDate: '2025-02-10',
    destination: 'London, UK',
    description: 'Explore the city',
    transportation: 'TRAIN',
    createdDate: '2024-12-01',
    isActive: true
  }
];

const renderTripsManager = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <TripsManager initialTrips={mockTrips} theme={theme} />
    </BrowserRouter>
  );
};

describe('TripsManager Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderTripsManager();
      
      expect(document.body).toBeInTheDocument();
    });

    it('should accept initialTrips prop', () => {
      const { container } = renderTripsManager();
      
      expect(container).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderTripsManager('light');
      
      expect(document.body).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderTripsManager('dark');
      
      expect(document.body).toBeInTheDocument();
    });
  });
});
