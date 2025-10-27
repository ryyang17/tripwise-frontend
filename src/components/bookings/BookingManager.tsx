import React, { useState, useEffect } from 'react';
import { 
  Plane, 
  Building2, 
  Calendar, 
  MapPin, 
  Euro,
  Check,
  X,
  Edit3,
  ExternalLink,
  Plus,
  BookmarkCheck
} from 'lucide-react';
import { ExternalBookingService } from '../../services/externalBookingService';
import { SavedBookingOption } from '../../types/booking';
import { Theme } from '../../types';
import BookingIntegration from './BookingIntegration';

interface BookingManagerProps {
  theme: Theme;
  tripId: number;
  tripDestination?: string;
  tripStartDate?: string;
  tripEndDate?: string;
}

const BookingManager: React.FC<BookingManagerProps> = ({
  theme,
  tripId,
  tripDestination,
  tripStartDate,
  tripEndDate
}) => {
  const [savedBookings, setSavedBookings] = useState<SavedBookingOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBookingSearch, setShowBookingSearch] = useState(false);
  const [editingBooking, setEditingBooking] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');

  const loadSavedBookings = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const bookings = await ExternalBookingService.getSavedBookingOptions(tripId);
      setSavedBookings(bookings);
    } catch (error) {
      console.error('Failed to load saved bookings:', error);
    } finally {
      setIsLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadSavedBookings();
  }, [loadSavedBookings]);

  const handleBookingStatusToggle = async (bookingId: string, isBooked: boolean) => {
    try {
      const updatedBooking = await ExternalBookingService.updateBookingStatus(bookingId, isBooked);
      if (updatedBooking) {
        setSavedBookings(prev => 
          prev.map(b => b.id === bookingId ? updatedBooking : b)
        );
      }
    } catch (error) {
      console.error('Failed to update booking status:', error);
    }
  };

  const handleNotesUpdate = async (bookingId: string) => {
    try {
      const booking = savedBookings.find(b => b.id === bookingId);
      if (booking) {
        const updatedBooking = await ExternalBookingService.updateBookingStatus(
          bookingId, 
          booking.isBooked, 
          editNotes
        );
        if (updatedBooking) {
          setSavedBookings(prev => 
            prev.map(b => b.id === bookingId ? updatedBooking : b)
          );
        }
      }
      setEditingBooking(null);
      setEditNotes('');
    } catch (error) {
      console.error('Failed to update booking notes:', error);
    }
  };

  const handleRemoveBooking = async (bookingId: string) => {
    try {
      const success = await ExternalBookingService.removeSavedBookingOption(bookingId);
      if (success) {
        setSavedBookings(prev => prev.filter(b => b.id !== bookingId));
      }
    } catch (error) {
      console.error('Failed to remove booking:', error);
    }
  };

  const formatPrice = (price: { amount: string; currency: string }) => {
    const symbol = price.currency === 'EUR' ? '€' : price.currency === 'USD' ? '$' : price.currency;
    return `${symbol}${parseFloat(price.amount).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const themeClasses = {
    container: theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900',
    card: theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
    button: theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600',
    input: theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
  };

  // Group bookings by type
  const flightBookings = savedBookings.filter(b => b.type === 'flight');
  const hotelBookings = savedBookings.filter(b => b.type === 'hotel');

  return (
    <div className={`${themeClasses.container} rounded-lg border p-6`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
            <BookmarkCheck className="w-6 h-6" />
            Saved Bookings
          </h2>
          <p className="text-sm opacity-70">
            Manage your saved flight and hotel options
          </p>
        </div>
        <button
          onClick={() => setShowBookingSearch(!showBookingSearch)}
          className={`${themeClasses.button} text-white px-4 py-2 rounded-md font-medium flex items-center gap-2`}
        >
          <Plus className="w-4 h-4" />
          Add Booking Options
        </button>
      </div>

      {/* Booking Search Integration */}
      {showBookingSearch && (
        <div className="mb-8">
          <BookingIntegration
            theme={theme}
            tripId={tripId}
            tripDestination={tripDestination}
            tripStartDate={tripStartDate}
            tripEndDate={tripEndDate}
            onBookingSaved={() => {
              loadSavedBookings();
            }}
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      ) : savedBookings.length === 0 ? (
        <div className="text-center py-8">
          <Plane className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No saved bookings yet</p>
          <p className="text-sm opacity-70 mb-4">
            Search and save flight and hotel options for your trip
          </p>
          <button
            onClick={() => setShowBookingSearch(true)}
            className={`${themeClasses.button} text-white px-6 py-3 rounded-md font-medium flex items-center gap-2 mx-auto`}
          >
            <Plus className="w-4 h-4" />
            Search Booking Options
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Flight Bookings */}
          {flightBookings.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plane className="w-5 h-5" />
                Flights ({flightBookings.length})
              </h3>
              <div className="space-y-4">
                {flightBookings.map((booking) => (
                  <div key={booking.id} className={`${themeClasses.card} border rounded-lg p-4`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h4 className="text-lg font-semibold">{booking.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.isBooked 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}>
                            {booking.isBooked ? 'Booked' : 'Saved'}
                          </span>
                        </div>
                        <p className="text-sm opacity-70 mb-2">{booking.description}</p>
                        
                        <div className="flex items-center gap-6 text-sm mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {booking.location.from} → {booking.location.to}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(booking.dates.from)}
                            {booking.dates.to && ` → ${formatDate(booking.dates.to)}`}
                          </div>
                          <div className="flex items-center gap-1">
                            <Euro className="w-3 h-3" />
                            {formatPrice(booking.price)}
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="text-sm opacity-80 bg-gray-100 dark:bg-gray-700 p-2 rounded">
                            <strong>Notes:</strong> {booking.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleBookingStatusToggle(booking.id, !booking.isBooked)}
                          className={`p-2 rounded-md ${
                            booking.isBooked
                              ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900'
                              : 'text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                          title={booking.isBooked ? 'Mark as not booked' : 'Mark as booked'}
                        >
                          {booking.isBooked ? <Check className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
                        </button>
                        
                        <button
                          onClick={() => {
                            setEditingBooking(booking.id);
                            setEditNotes(booking.notes || '');
                          }}
                          className="p-2 rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900"
                          title="Edit notes"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleRemoveBooking(booking.id)}
                          className="p-2 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                          title="Remove booking"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        
                        <ExternalLink className="w-4 h-4 opacity-40" />
                      </div>
                    </div>

                    {/* Edit Notes */}
                    {editingBooking === booking.id && (
                      <div className="mt-3 p-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Add notes about this booking..."
                            className={`flex-1 px-3 py-2 border rounded-md ${themeClasses.input}`}
                          />
                          <button
                            onClick={() => handleNotesUpdate(booking.id)}
                            className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingBooking(null);
                              setEditNotes('');
                            }}
                            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hotel Bookings */}
          {hotelBookings.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Hotels ({hotelBookings.length})
              </h3>
              <div className="space-y-4">
                {hotelBookings.map((booking) => (
                  <div key={booking.id} className={`${themeClasses.card} border rounded-lg p-4`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h4 className="text-lg font-semibold">{booking.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.isBooked 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}>
                            {booking.isBooked ? 'Booked' : 'Saved'}
                          </span>
                        </div>
                        <p className="text-sm opacity-70 mb-2">{booking.description}</p>
                        
                        <div className="flex items-center gap-6 text-sm mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {booking.location.city}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(booking.dates.from)} → {formatDate(booking.dates.to || '')}
                          </div>
                          <div className="flex items-center gap-1">
                            <Euro className="w-3 h-3" />
                            {formatPrice(booking.price)}
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="text-sm opacity-80 bg-gray-100 dark:bg-gray-700 p-2 rounded">
                            <strong>Notes:</strong> {booking.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleBookingStatusToggle(booking.id, !booking.isBooked)}
                          className={`p-2 rounded-md ${
                            booking.isBooked
                              ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900'
                              : 'text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                          title={booking.isBooked ? 'Mark as not booked' : 'Mark as booked'}
                        >
                          {booking.isBooked ? <Check className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
                        </button>
                        
                        <button
                          onClick={() => {
                            setEditingBooking(booking.id);
                            setEditNotes(booking.notes || '');
                          }}
                          className="p-2 rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900"
                          title="Edit notes"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleRemoveBooking(booking.id)}
                          className="p-2 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                          title="Remove booking"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        
                        <ExternalLink className="w-4 h-4 opacity-40" />
                      </div>
                    </div>

                    {/* Edit Notes */}
                    {editingBooking === booking.id && (
                      <div className="mt-3 p-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Add notes about this booking..."
                            className={`flex-1 px-3 py-2 border rounded-md ${themeClasses.input}`}
                          />
                          <button
                            onClick={() => handleNotesUpdate(booking.id)}
                            className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingBooking(null);
                              setEditNotes('');
                            }}
                            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className={`${themeClasses.card} border rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20`}>
            <h4 className="font-semibold mb-2">Booking Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-2xl font-bold text-blue-600">{flightBookings.length}</div>
                <div className="opacity-70">Flight options</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{hotelBookings.length}</div>
                <div className="opacity-70">Hotel options</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {savedBookings.filter(b => b.isBooked).length}
                </div>
                <div className="opacity-70">Booked</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {savedBookings.filter(b => !b.isBooked).length}
                </div>
                <div className="opacity-70">Pending</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingManager;