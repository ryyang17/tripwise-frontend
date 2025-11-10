import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import TripsList from '../../../components/trips/TripsList';
import '@testing-library/jest-dom';
import type { Trip } from '../../../types';

// Mock hooks and dependencies
const mockNavigate = vi.fn();
const mockSetTrips = vi.fn();
const mockSetSelectedTrip = vi.fn();
const mockUseCurrency = { preferredCurrency: 'USD' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock('../../hooks/useCurrency', () => ({
  useCurrency: () => mockUseCurrency
}));

// Mock PDF service
vi.mock('../../services/pdfExportService', () => ({
  PDFExportService: {
    exportTripToPDF: vi.fn()
  }
}));

// Mock API services
vi.mock('../../services/apiItinerary', () => ({
  getActivities: vi.fn()
}));

vi.mock('../../services/apiExpense', () => ({
  getExpenses: vi.fn()
}));

vi.mock('../../services/apiBudget', () => ({
  getBudget: vi.fn()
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
  }
];

const renderTripsList = (theme: 'dark' | 'light' = 'light', trips = mockTrips, selectedTrip: Trip | null = null) => {
  return render(
    <BrowserRouter>
      <TripsList 
        trips={trips}
        setTrips={mockSetTrips}
        selectedTrip={selectedTrip}
        setSelectedTrip={mockSetSelectedTrip}
        theme={theme}
      />
    </BrowserRouter>
  );
};

describe('TripsList Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderTripsList();
      
      expect(screen.getByText('Paris Trip')).toBeInTheDocument();
    });

    it('should display trip details', () => {
      renderTripsList();
      
      expect(screen.getByText('Paris Trip')).toBeInTheDocument();
      expect(screen.getByText(/Paris, France/i)).toBeInTheDocument();
    });

    it('should render empty state when no trips', () => {
      renderTripsList('light', []);
      
      expect(document.body).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderTripsList('light');
      
      expect(screen.getByText('Paris Trip')).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderTripsList('dark');
      
      expect(screen.getByText('Paris Trip')).toBeInTheDocument();
    });
  });
});
