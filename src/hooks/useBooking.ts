import { useState, useCallback } from 'react';
import { ExternalBookingService } from '../components/bookings/externalBookingService';
import {
  FlightSearchParams,
  HotelSearchParams,
  FlightOffer,
  HotelOffer,
  SavedBookingOption,
  LocationSearchResponse
} from '../types/booking';

export interface UseBookingReturn {
  // Flight search
  flightResults: FlightOffer[];
  searchFlights: (params: FlightSearchParams) => Promise<void>;
  
  // Hotel search
  hotelResults: HotelOffer[];
  searchHotels: (params: HotelSearchParams) => Promise<void>;
  
  // Location search
  searchLocations: (keyword: string) => Promise<LocationSearchResponse | null>;
  
  // Saved bookings management
  savedBookings: SavedBookingOption[];
  saveBookingOption: (type: 'flight' | 'hotel', data: FlightOffer | HotelOffer, tripId: number) => Promise<SavedBookingOption | null>;
  removeSavedBooking: (bookingId: string) => Promise<boolean>;
  updateBookingStatus: (bookingId: string, isBooked: boolean, notes?: string) => Promise<SavedBookingOption | null>;
  loadSavedBookings: (tripId: number) => Promise<void>;
  
  // State
  isLoading: boolean;
  error: string | null;
  
  // Utilities
  clearError: () => void;
  clearResults: () => void;
}

export const useBooking = (): UseBookingReturn => {
  const [flightResults, setFlightResults] = useState<FlightOffer[]>([]);
  const [hotelResults, setHotelResults] = useState<HotelOffer[]>([]);
  const [savedBookings, setSavedBookings] = useState<SavedBookingOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearResults = useCallback(() => {
    setFlightResults([]);
    setHotelResults([]);
  }, []);

  const searchFlights = useCallback(async (params: FlightSearchParams) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await ExternalBookingService.searchFlights(params);
      setFlightResults(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search flights';
      setError(errorMessage);
      setFlightResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchHotels = useCallback(async (params: HotelSearchParams) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await ExternalBookingService.searchHotels(params);
      setHotelResults(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search hotels';
      setError(errorMessage);
      setHotelResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchLocations = useCallback(async (keyword: string): Promise<LocationSearchResponse | null> => {
    if (keyword.length < 2) {
      return null;
    }

    try {
      const response = await ExternalBookingService.searchLocations(keyword);
      return response;
    } catch (err) {
      console.error('Location search failed:', err);
      return null;
    }
  }, []);

  const saveBookingOption = useCallback(async (
    type: 'flight' | 'hotel', 
    data: FlightOffer | HotelOffer, 
    tripId: number
  ): Promise<SavedBookingOption | null> => {
    try {
      let bookingOption: Omit<SavedBookingOption, 'id' | 'savedAt'>;

      if (type === 'flight') {
        const flight = data as FlightOffer;
        const segment = flight.itineraries[0]?.segments[0];
        bookingOption = {
          tripId,
          type: 'flight',
          title: `${segment?.departure.iataCode} → ${segment?.arrival.iataCode}`,
          description: `Flight ${segment?.carrierCode}${segment?.number}`,
          price: {
            amount: flight.price.total,
            currency: flight.price.currency
          },
          dates: {
            from: segment?.departure.at.split('T')[0] || '',
            to: segment?.arrival.at.split('T')[0] || ''
          },
          location: {
            from: segment?.departure.iataCode,
            to: segment?.arrival.iataCode
          },
          externalData: flight,
          isBooked: false
        };
      } else {
        const hotel = data as HotelOffer;
        const offer = hotel.offers[0];
        bookingOption = {
          tripId,
          type: 'hotel',
          title: hotel.hotel.name,
          description: offer?.room.type || 'Hotel room',
          price: {
            amount: offer?.price.total || '0',
            currency: offer?.price.currency || 'EUR'
          },
          dates: {
            from: offer?.checkInDate || '',
            to: offer?.checkOutDate || ''
          },
          location: {
            city: hotel.hotel.cityCode
          },
          externalData: hotel,
          isBooked: false
        };
      }

      const savedBooking = await ExternalBookingService.saveBookingOption(bookingOption);
      setSavedBookings(prev => [...prev, savedBooking]);
      return savedBooking;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save booking option';
      setError(errorMessage);
      return null;
    }
  }, []);

  const removeSavedBooking = useCallback(async (bookingId: string): Promise<boolean> => {
    try {
      const success = await ExternalBookingService.removeSavedBookingOption(bookingId);
      if (success) {
        setSavedBookings(prev => prev.filter(b => b.id !== bookingId));
      }
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove booking';
      setError(errorMessage);
      return false;
    }
  }, []);

  const updateBookingStatus = useCallback(async (
    bookingId: string, 
    isBooked: boolean, 
    notes?: string
  ): Promise<SavedBookingOption | null> => {
    try {
      const updatedBooking = await ExternalBookingService.updateBookingStatus(bookingId, isBooked, notes);
      if (updatedBooking) {
        setSavedBookings(prev => prev.map(b => b.id === bookingId ? updatedBooking : b));
      }
      return updatedBooking;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update booking status';
      setError(errorMessage);
      return null;
    }
  }, []);

  const loadSavedBookings = useCallback(async (tripId: number) => {
    try {
      const bookings = await ExternalBookingService.getSavedBookingOptions(tripId);
      setSavedBookings(bookings);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load saved bookings';
      setError(errorMessage);
    }
  }, []);

  return {
    // Flight search
    flightResults,
    searchFlights,
    
    // Hotel search
    hotelResults,
    searchHotels,
    
    // Location search
    searchLocations,
    
    // Saved bookings management
    savedBookings,
    saveBookingOption,
    removeSavedBooking,
    updateBookingStatus,
    loadSavedBookings,
    
    // State
    isLoading,
    error,
    
    // Utilities
    clearError,
    clearResults
  };
};