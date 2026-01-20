import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plane, 
  Building2, 
  Calendar, 
  MapPin, 
  Trash2, 
  Plus,
  BookmarkCheck,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTrips } from '../../hooks/useTrip';
import apiBooking from '../../services/apiBooking';
import { SavedBookingOption } from '../../types/booking';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';
import BookingIntegration from './BookingIntegration';

interface BookingsOverviewProps {
  theme: 'dark' | 'light';
  userId: number;
}

interface TripBookings {
  tripId: number;
  tripName: string;
  destination: string;
  startDate: string;
  endDate: string;
  bookings: SavedBookingOption[];
}

const BookingsOverview: React.FC<BookingsOverviewProps> = ({ theme, userId }) => {
  const navigate = useNavigate();
  useAuth();
  const { trips, fetchTrips } = useTrips(userId);
  const [tripsWithBookings, setTripsWithBookings] = useState<TripBookings[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    bookingId?: string;
    bookingTitle?: string;
    tripId?: number;
  }>({ isOpen: false });
  const [showBookingIntegration, setShowBookingIntegration] = useState<null | number>(null);

  const handleBookingSaved = async (booking: SavedBookingOption) => {
    // Refresh bookings for the specific trip
    try {
      const bookings = await apiBooking.getBookingsByTrip(booking.tripId);
      setTripsWithBookings(prev =>
        prev.map(trip =>
          trip.tripId === booking.tripId
            ? { ...trip, bookings }
            : trip
        )
      );
      // Close the booking integration panel
      setShowBookingIntegration(null);
    } catch (error) {
      console.error('Failed to refresh bookings:', error);
    }
  };

  useEffect(() => {
    let mounted = true;

    const loadAllData = async () => {
      if (!mounted) return;
      
      setLoading(true);
      setError(null);

      try {
        // Fetch trips first
        await fetchTrips();
        // Don't set loading to false here - let the bookings effect handle it
      } catch (err) {
        if (mounted) {
          console.error('Error fetching trips:', err);
          setError('Failed to load trips. Please check if you have any trips created.');
          setLoading(false);
          setTripsWithBookings([]);
        }
      }
    };

    loadAllData();

    return () => {
      mounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount

  
  useEffect(() => {
    let mounted = true;

    const loadBookings = async () => {
      if (!mounted) return;
      
      // If trips is null/undefined, still loading trips
      if (trips === null || trips === undefined) {
        return;
      }
      
      // If no trips exist, stop loading
      if (trips.length === 0) {
        if (mounted) {
          setTripsWithBookings([]);
          setLoading(false);
        }
        return;
      }

      try {
        const bookingsPromises = trips.map(async (trip) => {
          try {
            const bookings = await apiBooking.getBookingsByTrip(trip.tripId);
            return {
              tripId: trip.tripId,
              tripName: trip.tripName || '',
              destination: trip.destination,
              startDate: trip.startDate,
              endDate: trip.endDate,
              bookings
            };
          } catch (err) {
            console.error(`Failed to load bookings for trip ${trip.tripId}:`, err);
            return {
              tripId: trip.tripId,
              tripName: trip.tripName || '',
              destination: trip.destination,
              startDate: trip.startDate,
              endDate: trip.endDate,
              bookings: []
            };
          }
        });

        const results = await Promise.all(bookingsPromises);
        if (mounted) {
          setTripsWithBookings(results);
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          console.error('Error loading bookings:', err);
          setError('Failed to load bookings. Some trips may not be accessible.');
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      mounted = false;
    };
  }, [trips]); // Depend on trips to avoid missing updates

  const handleDeleteBooking = async (bookingId: string, bookingTitle: string, tripId: number) => {
    setDeleteModal({
      isOpen: true,
      bookingId,
      bookingTitle,
      tripId
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.bookingId || !deleteModal.tripId) return;

    try {
      const numericId = parseInt(deleteModal.bookingId, 10);
      if (!isNaN(numericId)) {
        await apiBooking.deleteBooking(numericId);
      }

      // Update local state
      setTripsWithBookings(prev =>
        prev.map(trip =>
          trip.tripId === deleteModal.tripId
            ? {
                ...trip,
                bookings: trip.bookings.filter(b => b.id !== deleteModal.bookingId)
              }
            : trip
        )
      );

      setDeleteModal({ isOpen: false });
    } catch (error) {
      console.error('Failed to delete booking:', error);
      setError('Failed to delete booking. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatPrice = (price: { amount: string; currency: string }) => {
    const symbol = price.currency === 'EUR' ? '€' : price.currency === 'USD' ? '$' : price.currency;
    return `${symbol}${parseFloat(price.amount).toFixed(2)}`;
  };

  const getTotalBookingPrice = (bookings: SavedBookingOption[]) => {
    if (bookings.length === 0) return { amount: '0', currency: 'EUR' };
    const total = bookings.reduce((sum, booking) => sum + parseFloat(booking.price.amount), 0);
    const currency = bookings[0]?.price.currency || 'EUR';
    return { amount: total.toFixed(2), currency };
  };

  const themeClasses = {
    container: theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-gray-900',
    card: theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-gray-900',
    border: theme === 'dark' ? 'border-slate-700' : 'border-gray-200',
    button: theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
  };

  if (loading) {
    return (
      <div className={`${themeClasses.container} min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg">Loading bookings...</p>
        </div>
      </div>
    );
  }
  

  return (
    <div className={`${themeClasses.container} min-h-screen py-8 px-4`}>
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Delete Booking"
        message={`Are you sure you want to delete "${deleteModal.bookingTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false })}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary btn-primary--outline"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              background: 'transparent',
              color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
              borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0',
              marginBottom: '16px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
              e.currentTarget.style.borderColor = '#faa935';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
            }}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                <BookmarkCheck className="w-8 h-8" />
                My Bookings
              </h1>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Manage flight and hotel bookings across all your trips
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className={`mb-6 p-4 rounded-lg border ${
            theme === 'dark' 
              ? 'bg-red-900/20 border-red-800 text-red-300' 
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Trips List */}
        {tripsWithBookings.length === 0 ? (
          <div className={`${themeClasses.card} border ${themeClasses.border} rounded-lg p-12 text-center`}>
            <BookmarkCheck className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className="text-xl font-semibold mb-2">No Trips Yet</h3>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Create a trip first to start adding bookings
            </p>
            <button
              onClick={() => setShowBookingIntegration(0)}
              className={`${themeClasses.button} text-white px-6 py-2 rounded-md font-medium`}
            >
              Create Your First Trip
            </button>
            {showBookingIntegration === 0 && (
              <div className="mt-8">
                <BookingIntegration 
                  theme={theme} 
                  tripId={0}
                  onBookingSaved={handleBookingSaved}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {tripsWithBookings.map((trip) => (
              <div
                key={trip.tripId}
                className={`${themeClasses.card} border ${themeClasses.border} rounded-lg p-6`}
              >
                {/* Trip Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {trip.destination}
                      {trip.tripName && (
                        <span className={`ml-2 text-lg font-normal ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {trip.tripName}
                        </span>
                      )}
                    </h2>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                      </div>
                      {trip.bookings.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="font-semibold">
                            {formatPrice(getTotalBookingPrice(trip.bookings))}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowBookingIntegration(trip.tripId)}
                      className={`px-4 py-2 rounded-md font-medium transition-colors ${
                        theme === 'dark'
                          ? 'bg-slate-700 hover:bg-slate-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Plus className="w-4 h-4 inline mr-2" />
                      Add Booking
                    </button>
                  </div>
                </div>

                {/* Bookings List */}
                {trip.bookings.length === 0 ? (
                  <div className={`border-2 border-dashed ${themeClasses.border} rounded-lg p-8 text-center`}>
                    <Plane className={`w-12 h-12 mx-auto mb-3 ${
                      theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                    }`} />
                    <p className={`mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      No bookings yet for this trip
                    </p>
                    <button
                      onClick={() => setShowBookingIntegration(trip.tripId)}
                      className={`btn-primary--filled ${themeClasses.button} px-4 py-2 rounded-md text-sm font-medium`}
                    >
                      Add First Booking
                    </button>
                    {showBookingIntegration === trip.tripId && (
                      <div className="mt-8">
                        <BookingIntegration
                          theme={theme}
                          tripId={trip.tripId}
                          tripDestination={trip.destination}
                          tripStartDate={trip.startDate}
                          tripEndDate={trip.endDate}
                          onBookingSaved={handleBookingSaved}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {trip.bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className={`border ${themeClasses.border} rounded-lg p-4 hover:shadow-md transition-shadow`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            {/* Icon */}
                            <div className={`p-2 rounded-lg ${
                              booking.type === 'flight'
                                ? theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-50 text-blue-600'
                                : theme === 'dark' ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-50 text-purple-600'
                            }`}>
                              {booking.type === 'flight' ? (
                                <Plane className="w-5 h-5" />
                              ) : (
                                <Building2 className="w-5 h-5" />
                              )}
                            </div>

                            {/* Booking Details */}
                            <div className="flex-1">
                              <div className="font-semibold text-base mb-1">{booking.title}</div>
                              <div className={`text-sm mb-2 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {booking.description}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>{booking.dates.from}</span>
                                  {booking.dates.to && (
                                    <>
                                      <span>→</span>
                                      <span>{booking.dates.to}</span>
                                    </>
                                  )}
                                </div>
                                {booking.location.from && booking.location.to && (
                                  <div className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    <span>{booking.location.from} → {booking.location.to}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Price and Actions */}
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="font-bold text-lg">{formatPrice(booking.price)}</div>
                              <div className={`text-xs ${
                                theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                              }`}>
                                {booking.backendId ? 'Saved' : 'Local only'}
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteBooking(booking.id, booking.title, trip.tripId)}
                              className={`p-2 rounded-md transition-colors ${
                                theme === 'dark'
                                  ? 'hover:bg-red-900/30 text-red-400'
                                  : 'hover:bg-red-50 text-red-600'
                              }`}
                              title="Delete booking"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {trip.bookings.length > 0 && showBookingIntegration === trip.tripId && (
                  <div className="mt-8">
                    <BookingIntegration
                      theme={theme}
                      tripId={trip.tripId}
                      tripDestination={trip.destination}
                      tripStartDate={trip.startDate}
                      tripEndDate={trip.endDate}
                      onBookingSaved={handleBookingSaved}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Summary Footer */}
        {tripsWithBookings.length > 0 && (
          <div className={`${themeClasses.card} border ${themeClasses.border} rounded-lg p-6 mt-8`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Trips
                </div>
                <div className="text-2xl font-bold">{tripsWithBookings.length}</div>
              </div>
              <div>
                <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Bookings
                </div>
                <div className="text-2xl font-bold">
                  {tripsWithBookings.reduce((sum, trip) => sum + trip.bookings.length, 0)}
                </div>
              </div>
              <div>
                <div className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Flights / Hotels
                </div>
                <div className="text-2xl font-bold">
                  {tripsWithBookings.reduce((sum, trip) => 
                    sum + trip.bookings.filter(b => b.type === 'flight').length, 0
                  )} / {tripsWithBookings.reduce((sum, trip) => 
                    sum + trip.bookings.filter(b => b.type === 'hotel').length, 0
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsOverview;
