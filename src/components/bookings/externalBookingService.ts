// Saved bookings: backend storage with a localStorage fallback
import { SavedBookingOption } from '../../types/booking';
import apiBooking from '../../services/apiBooking';

class ExternalBookingService {
  public static async getSavedBookingOptions(tripId: number): Promise<SavedBookingOption[]> {
    try {
      // Fetch from backend
      const bookings = await apiBooking.getBookingsByTrip(tripId);
      console.log(`Loaded ${bookings.length} bookings from backend for trip ${tripId}`);
      return bookings;
    } catch (error) {
      console.error('Failed to fetch bookings from backend:', error);
      
      // Fallback: read from localStorage
      console.warn('Falling back to localStorage');
      const stored = localStorage.getItem(`trip_bookings_${tripId}`);
      return stored ? JSON.parse(stored) : [];
    }
  }

  public static async removeSavedBookingOption(bookingId: string): Promise<boolean> {
    try {
      const numericId = parseInt(bookingId, 10);
      
      if (!isNaN(numericId)) {
        // Try to delete from backend
        await apiBooking.deleteBooking(numericId);
        console.log('Booking deleted from backend:', numericId);
        return true;
      }
      
      // Fallback: delete from localStorage
      const allKeys = Object.keys(localStorage).filter(key => key.startsWith('trip_bookings_'));
      
      for (const key of allKeys) {
        const bookings: SavedBookingOption[] = JSON.parse(localStorage.getItem(key) || '[]');
        const updatedBookings = bookings.filter(b => b.id !== bookingId);
        
        if (updatedBookings.length !== bookings.length) {
          localStorage.setItem(key, JSON.stringify(updatedBookings));
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Error removing saved booking:', error);
      return false;
    }
  }

  public static async updateBookingStatus(
    bookingId: string, 
    isBooked: boolean, 
    notes?: string
  ): Promise<SavedBookingOption | null> {
    try {
      const numericId = parseInt(bookingId, 10);
      
      if (!isNaN(numericId)) {
        // Update via backend (if endpoint exists)
        // For now, we'll just update locally since backend doesn't have status update endpoint
        console.warn('Backend status update not implemented, updating localStorage only');
      }
      
      // Fallback: update in localStorage
      const allKeys = Object.keys(localStorage).filter(key => key.startsWith('trip_bookings_'));
      
      for (const key of allKeys) {
        const bookings: SavedBookingOption[] = JSON.parse(localStorage.getItem(key) || '[]');
        const bookingIndex = bookings.findIndex(b => b.id === bookingId);
        
        if (bookingIndex !== -1) {
          bookings[bookingIndex] = {
            ...bookings[bookingIndex],
            isBooked,
            notes,
            updatedAt: new Date().toISOString()
          };
          
          localStorage.setItem(key, JSON.stringify(bookings));
          return bookings[bookingIndex];
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error updating booking status:', error);
      return null;
    }
  }
}

export { ExternalBookingService };
