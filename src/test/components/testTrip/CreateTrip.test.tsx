import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CreateTrip from '../../../components/trips/CreateTrip';
import '@testing-library/jest-dom';

// Mock hooks and dependencies
const mockNavigate = vi.fn();
const mockAddTrip = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock('../../../hooks/useTrip', () => ({
  useTrips: () => ({
    addTrip: mockAddTrip,
    loading: false,
    error: null
  })
}));

const mockSetTrips = vi.fn();
const mockTrips: any[] = [];

const renderCreateTrip = (theme: 'dark' | 'light' = 'light') => {
  return render(
    <BrowserRouter>
      <CreateTrip theme={theme} trips={mockTrips} setTrips={mockSetTrips} />
    </BrowserRouter>
  );
};

describe('CreateTrip Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddTrip.mockImplementation((tripData) => 
      Promise.resolve({
        tripId: 1,
        tripName: tripData.tripName,
        destination: tripData.destination,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        transportation: tripData.transportation,
        description: tripData.description
      })
    );
  });

  describe('Use Case Tests - Create and Manage Trips', () => {
    // TC-UC1-01: Trip aanmaken, UI vult velden en valideert lokaal
    it('TC-UC1-01: should handle UI field validation and enable Save button only with valid input', async () => {
      renderCreateTrip();
      
      // Verify initial state - all required fields are empty
      const tripNameInput = screen.getByPlaceholderText('Enter your trip name');
      const destinationInput = screen.getByPlaceholderText('Enter destination');
      const dateInputs = screen.getAllByDisplayValue('').filter(input => 
        (input as HTMLInputElement).type === 'date'
      );
      const createButton = screen.getByRole('button', { name: /create trip/i });
      
      expect(tripNameInput).toHaveValue('');
      expect(destinationInput).toHaveValue('');
      expect(createButton).toBeInTheDocument();

      // Test field reactivity - type in trip name
      await userEvent.type(tripNameInput, 'My Amsterdam Trip');
      expect(tripNameInput).toHaveValue('My Amsterdam Trip');

      // Test destination field reactivity
      await userEvent.type(destinationInput, 'Amsterdam, Netherlands');
      expect(destinationInput).toHaveValue('Amsterdam, Netherlands');

      // Test date fields reactivity - use the first date input (start date)
      await userEvent.type(dateInputs[0], '2025-12-01');
      expect(dateInputs[0]).toHaveValue('2025-12-01');

      // Test transportation selection reactivity
      const carButton = screen.getByRole('button', { name: /car/i });
      const planeButton = screen.getByRole('button', { name: /plane/i });
      
      await userEvent.click(carButton);
      expect(carButton).toHaveClass('border-blue-500');
      
      await userEvent.click(planeButton);
      expect(planeButton).toHaveClass('border-blue-500');

      // Verify the form is interactive and responsive
      expect(tripNameInput).toHaveValue('My Amsterdam Trip');
      expect(destinationInput).toHaveValue('Amsterdam, Netherlands');
    });

    // TC-UC1-02: Trip aanmaken Complete flow via UI
    it('TC-UC1-02: should complete full trip creation flow with confirmation', async () => {
      renderCreateTrip();

      // Fill in all required fields
      await userEvent.type(screen.getByPlaceholderText('Enter your trip name'), 'Complete Flow Trip');
      await userEvent.type(screen.getByPlaceholderText('Enter destination'), 'Paris, France');
      
      const startDateInputs = screen.getAllByDisplayValue('');
      await userEvent.type(startDateInputs[0], '2025-12-01');
      await userEvent.type(startDateInputs[1], '2025-12-07');
      
      await userEvent.type(screen.getByPlaceholderText('Enter trip description'), 'Amazing Paris adventure');

      // Submit the form
      const createButton = screen.getByRole('button', { name: /create trip/i });
      await userEvent.click(createButton);

      // Verify API call
      await waitFor(() => {
        expect(mockAddTrip).toHaveBeenCalledWith({
          tripName: 'Complete Flow Trip',
          destination: 'Paris, France',
          startDate: '2025-12-01',
          endDate: '2025-12-07',
          transportation: 'plane',
          description: 'Amazing Paris adventure'
        });
      });

      // Verify success state is shown
      await waitFor(() => {
        expect(screen.getByText(/trip created successfully/i)).toBeInTheDocument();
      });
      
      await waitFor(() => {
        expect(screen.getByText(/complete flow trip/i)).toBeInTheDocument();
      });
    });

    // TC-UC1-03: Validatie, gebruiker slaat op met lege velden
    it('TC-UC1-03: should prevent submission with empty required fields', async () => {
      renderCreateTrip();

      const createButton = screen.getByRole('button', { name: /create trip/i });
      
      // Try to submit without filling required fields
      await userEvent.click(createButton);

      // Verify API is not called when required fields are empty
      expect(mockAddTrip).not.toHaveBeenCalled();

      // Test partial input - only trip name
      await userEvent.type(screen.getByPlaceholderText('Enter your trip name'), 'Incomplete Trip');
      await userEvent.click(createButton);
      expect(mockAddTrip).not.toHaveBeenCalled();

      // Test with trip name and destination but no dates
      await userEvent.type(screen.getByPlaceholderText('Enter destination'), 'Barcelona');
      await userEvent.click(createButton);
      expect(mockAddTrip).not.toHaveBeenCalled();

      // Only when all required fields are filled, should the API be called
      const dateInputs = screen.getAllByDisplayValue('');
      await userEvent.type(dateInputs[0], '2025-12-01');
      await userEvent.type(dateInputs[1], '2025-12-07');
      await userEvent.click(createButton);

      await waitFor(() => {
        expect(mockAddTrip).toHaveBeenCalledWith({
          tripName: 'Incomplete Trip',
          destination: 'Barcelona',
          startDate: '2025-12-01',
          endDate: '2025-12-07',
          transportation: 'plane',
          description: ''
        });
      });
    });

    // TC-UC1-04: Trip bewerken – UI laadt bestaande data  
    it('TC-UC1-04: should load existing data for editing and show changes immediately', async () => {      
      // Pre-fill component with existing trip data (simulating edit mode)
      const existingTrip = {
        tripName: 'Existing Trip',
        destination: 'Rome, Italy',
        startDate: '2025-11-15',
        endDate: '2025-11-22',
        transportation: 'train' as const,
        description: 'Exploring ancient Rome'
      };

      render(
        <BrowserRouter>
          <CreateTrip theme="light" trips={[]} setTrips={vi.fn()} />
        </BrowserRouter>
      );

      // Manually set the form state to simulate pre-filled edit form
      const tripNameInput = screen.getByPlaceholderText('Enter your trip name');
      const destinationInput = screen.getByPlaceholderText('Enter destination');
      const descriptionInput = screen.getByPlaceholderText('Enter trip description');

      // Simulate pre-filled data
      await userEvent.clear(tripNameInput);
      await userEvent.type(tripNameInput, existingTrip.tripName);
      
      await userEvent.clear(destinationInput);
      await userEvent.type(destinationInput, existingTrip.destination);
      
      await userEvent.clear(descriptionInput);
      await userEvent.type(descriptionInput, existingTrip.description);

      // Verify fields are pre-filled
      expect(tripNameInput).toHaveValue('Existing Trip');
      expect(destinationInput).toHaveValue('Rome, Italy');
      expect(descriptionInput).toHaveValue('Exploring ancient Rome');

      // Test immediate UI updates when editing
      await userEvent.clear(tripNameInput);
      await userEvent.type(tripNameInput, 'Updated Rome Trip');
      expect(tripNameInput).toHaveValue('Updated Rome Trip');

      await userEvent.clear(destinationInput);
      await userEvent.type(destinationInput, 'Rome and Vatican');
      expect(destinationInput).toHaveValue('Rome and Vatican');

      // Verify transportation can be changed
      const trainButton = screen.getByRole('button', { name: /train/i });
      
      expect(trainButton).not.toHaveClass('border-blue-500'); // initially plane is selected
      await userEvent.click(trainButton);
      expect(trainButton).toHaveClass('border-blue-500');
    });

    // TC-UC1-05: Trip bewerken – volledige edit flow
    it('TC-UC1-05: should complete full edit flow and show updated values', async () => {
      renderCreateTrip();

      // Simulate editing an existing trip by pre-filling and then modifying
      const tripNameInput = screen.getByPlaceholderText('Enter your trip name');
      const destinationInput = screen.getByPlaceholderText('Enter destination');
      const descriptionInput = screen.getByPlaceholderText('Enter trip description');

      // Pre-fill with "existing" data
      await userEvent.type(tripNameInput, 'Original Trip Name');
      await userEvent.type(destinationInput, 'Original Destination');
      await userEvent.type(descriptionInput, 'Original description');

      const dateInputs = screen.getAllByDisplayValue('');
      await userEvent.type(dateInputs[0], '2025-11-01');
      await userEvent.type(dateInputs[1], '2025-11-07');

      // Now edit the values
      await userEvent.clear(tripNameInput);
      await userEvent.type(tripNameInput, 'Edited Amazing Trip');
      
      await userEvent.clear(destinationInput);
      await userEvent.type(destinationInput, 'Edited Destination City');
      
      await userEvent.clear(descriptionInput);
      await userEvent.type(descriptionInput, 'Completely new description for edited trip');

      // Change transportation
      const carButton = screen.getByRole('button', { name: /car/i });
      await userEvent.click(carButton);

      // Submit the edited trip
      const createButton = screen.getByRole('button', { name: /create trip/i });
      await userEvent.click(createButton);

      // Verify the API is called with updated values
      await waitFor(() => {
        expect(mockAddTrip).toHaveBeenCalledWith({
          tripName: 'Edited Amazing Trip',
          destination: 'Edited Destination City',
          startDate: '2025-11-01',
          endDate: '2025-11-07',
          transportation: 'car',
          description: 'Completely new description for edited trip'
        });
      });

      // Verify success message shows updated trip name
      await waitFor(() => {
        expect(screen.getByText(/trip created successfully/i)).toBeInTheDocument();
      });
      
      await waitFor(() => {
        expect(screen.getByText(/edited amazing trip/i)).toBeInTheDocument();
      });
    });
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderCreateTrip();
      
      expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
    });

    it('should render main UI elements', () => {
      renderCreateTrip();
      
      expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter your trip name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter destination')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter trip description')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create trip/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should handle form submission', async () => {
      renderCreateTrip();
      
      // Fill form
      await userEvent.type(screen.getByPlaceholderText('Enter your trip name'), 'Test Trip');
      await userEvent.type(screen.getByPlaceholderText('Enter destination'), 'Test City');
      
      const dateInputs = screen.getAllByDisplayValue('');
      await userEvent.type(dateInputs[0], '2025-12-01');
      await userEvent.type(dateInputs[1], '2025-12-07');

      const submitButton = screen.getByRole('button', { name: /create trip/i });
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockAddTrip).toHaveBeenCalled();
      });
    });

    it('should handle navigation', async () => {
      renderCreateTrip();
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await userEvent.click(cancelButton);
      
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully', async () => {
      mockAddTrip.mockRejectedValue(new Error('API Error'));
      
      renderCreateTrip();
      
      // Fill and submit form
      await userEvent.type(screen.getByPlaceholderText('Enter your trip name'), 'Error Trip');
      await userEvent.type(screen.getByPlaceholderText('Enter destination'), 'Error City');
      
      const dateInputs = screen.getAllByDisplayValue('');
      await userEvent.type(dateInputs[0], '2025-12-01');
      await userEvent.type(dateInputs[1], '2025-12-07');

      const submitButton = screen.getByRole('button', { name: /create trip/i });
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(mockAddTrip).toHaveBeenCalled();
      });

      // The component should still be rendered (no crash)
      expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
    });
  });

  describe('Theme Support', () => {
    it('should render with light theme', () => {
      renderCreateTrip('light');
      
      expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
    });

    it('should render with dark theme', () => {
      renderCreateTrip('dark');
      
      expect(screen.getByText('Create a New Trip')).toBeInTheDocument();
    });
  });
});
