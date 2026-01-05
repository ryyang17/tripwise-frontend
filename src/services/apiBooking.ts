// API service for backend booking endpoints
import axios from './axiosConfig';
import { SavedBookingOption } from '../types/booking';

export interface CreateBookingRequest {
  tripId: number;
  bookingType: 'FLIGHT' | 'HOTEL' | 'OTHER';
  provider: string; // 'Amadeus'
  bookingReference?: string;
  price: number;
  currency: string;
  searchParams: string; // JSON string of search parameters
  rawPayload: string; // JSON string of full Amadeus API response
}

export interface BookingResponse {
  id: number;
  tripId?: number; // Added to match backend response
  bookingType: string;
  provider: string;
  bookingReference?: string;
  price: number;
  currency: string;
  searchParams: string; // JSON string
  rawPayload: string; // JSON string
  createdDate: string;
}

// Convert frontend SavedBookingOption to backend CreateBookingRequest
export const toCreateBookingRequest = (
  booking: SavedBookingOption
): CreateBookingRequest => {
  return {
    tripId: booking.tripId,
    bookingType: booking.type === 'flight' ? 'FLIGHT' : booking.type === 'hotel' ? 'HOTEL' : 'OTHER',
    provider: 'Amadeus',
    bookingReference: booking.id,
    price: parseFloat(booking.price.amount),
    currency: booking.price.currency,
    searchParams: JSON.stringify({
      dates: booking.dates,
      location: booking.location,
      title: booking.title,
      description: booking.description
    }),
    rawPayload: JSON.stringify(booking.externalData || {})
  };
};

// Convert backend BookingResponse to frontend SavedBookingOption
export const toSavedBookingOption = (
  response: BookingResponse
): SavedBookingOption => {
  let searchParams: any = {};
  let externalData: any = {};
  
  try {
    searchParams = response.searchParams ? JSON.parse(response.searchParams) : {};
  } catch (e) {
    console.warn('Failed to parse searchParams:', e);
  }
  
  try {
    externalData = response.rawPayload ? JSON.parse(response.rawPayload) : {};
  } catch (e) {
    console.warn('Failed to parse rawPayload:', e);
  }
  
  return {
    id: response.id.toString(),
    tripId: response.tripId || 0,
    type: response.bookingType.toLowerCase() === 'flight' ? 'flight' : response.bookingType.toLowerCase() === 'hotel' ? 'hotel' : 'flight',
    title: searchParams.title || 'Booking',
    description: searchParams.description || `${response.provider} booking`,
    price: {
      amount: response.price.toString(),
      currency: response.currency
    },
    dates: searchParams.dates || { from: '' },
    location: searchParams.location || {},
    externalData: externalData,
    bookingUrl: undefined,
    notes: undefined,
    isBooked: true,
    backendId: response.id,
    savedAt: response.createdDate,
    updatedAt: response.createdDate
  };
};

// API calls to backend
const apiBooking = {
  // Save a new booking
  async createBooking(booking: SavedBookingOption): Promise<BookingResponse> {
    const request = toCreateBookingRequest(booking);
    try {
      const response = await axios.post<BookingResponse>(`/api/trips/${booking.tripId}/bookings`, request);
      return response.data;
    } catch (error: any) {
      console.error('Failed to create booking:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get all bookings for a trip
  async getBookingsByTrip(tripId: number): Promise<SavedBookingOption[]> {
    try {
      const response = await axios.get<BookingResponse[]>(`/api/trips/${tripId}/bookings`);
      return response.data.map(toSavedBookingOption);
    } catch (error: any) {
      // If 404, return empty array (no bookings yet)
      if (error.response?.status === 404) {
        return [];
      }
      console.error(`Failed to get bookings for trip ${tripId}:`, error.response?.data || error.message);
      throw error;
    }
  },

  // Get a specific booking by ID
  async getBookingById(bookingId: number): Promise<SavedBookingOption> {
    const response = await axios.get<BookingResponse>(`/api/bookings/${bookingId}`);
    return toSavedBookingOption(response.data);
  },

  // Delete a booking
  async deleteBooking(bookingId: number): Promise<void> {
    await axios.delete(`/api/bookings/${bookingId}`);
  },

  // Update booking notes/status (if backend supports it)
  async updateBooking(bookingId: number, updates: Partial<CreateBookingRequest>): Promise<BookingResponse> {
    const response = await axios.put<BookingResponse>(`/api/bookings/${bookingId}`, updates);
    return response.data;
  }
};

export default apiBooking;
