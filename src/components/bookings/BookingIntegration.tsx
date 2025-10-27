import React, { useState, useEffect } from 'react';
import { 
  Plane, 
  Building2, 
  Search, 
  Calendar, 
  MapPin, 
  Users, 
  Star,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Clock,
  Euro
} from 'lucide-react';
import { ExternalBookingService } from '../../services/externalBookingService';
import {
  FlightSearchParams,
  HotelSearchParams,
  FlightOffer,
  HotelOffer,
  SavedBookingOption
} from '../../types/booking';
import { Theme } from '../../types';
import ApiUsageMonitor from './ApiUsageMonitor';

interface BookingIntegrationProps {
  theme: Theme;
  tripId: number;
  tripDestination?: string;
  tripStartDate?: string;
  tripEndDate?: string;
  onBookingSaved?: (booking: SavedBookingOption) => void;
}

type BookingType = 'flights' | 'hotels';

const BookingIntegration: React.FC<BookingIntegrationProps> = ({
  theme,
  tripId,
  tripDestination,
  tripStartDate,
  tripEndDate,
  onBookingSaved
}) => {
  const [activeTab, setActiveTab] = useState<BookingType>('flights');
  const [isLoading, setIsLoading] = useState(false);
  
  // Flight search state
  const [flightParams, setFlightParams] = useState<FlightSearchParams>({
    origin: '',
    destination: tripDestination || '',
    departureDate: tripStartDate || '',
    returnDate: tripEndDate || '',
    adults: 1,
    children: 0,
    travelClass: 'ECONOMY'
  });
  const [flightResults, setFlightResults] = useState<FlightOffer[]>([]);

  // Hotel search state
  const [hotelParams, setHotelParams] = useState<HotelSearchParams>({
    cityCode: '',
    checkInDate: tripStartDate || '',
    checkOutDate: tripEndDate || '',
    roomQuantity: 1,
    adults: 1
  });
  const [hotelResults, setHotelResults] = useState<HotelOffer[]>([]);

  // Saved bookings
  const [savedBookings, setSavedBookings] = useState<SavedBookingOption[]>([]);

  const loadSavedBookings = React.useCallback(async () => {
    try {
      const bookings = await ExternalBookingService.getSavedBookingOptions(tripId);
      setSavedBookings(bookings);
    } catch (error) {
      console.error('Failed to load saved bookings:', error);
    }
  }, [tripId]);

  useEffect(() => {
    loadSavedBookings();
  }, [loadSavedBookings]);

  const searchLocations = async (keyword: string) => {
    if (keyword.length < 2) {
      return;
    }

    try {
      await ExternalBookingService.searchLocations(keyword);
      // Location suggestions could be implemented later if needed
    } catch (error) {
      console.error('Location search failed:', error);
    }
  };

  const searchFlights = async () => {
    if (!flightParams.origin || !flightParams.destination || !flightParams.departureDate) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await ExternalBookingService.searchFlights(flightParams);
      setFlightResults(response.data);
    } catch (error) {
      console.error('Flight search failed:', error);
      setFlightResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const searchHotels = async () => {
    if (!hotelParams.cityCode || !hotelParams.checkInDate || !hotelParams.checkOutDate) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await ExternalBookingService.searchHotels(hotelParams);
      setHotelResults(response.data);
    } catch (error) {
      console.error('Hotel search failed:', error);
      setHotelResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveBookingOption = async (type: 'flight' | 'hotel', data: FlightOffer | HotelOffer) => {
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
      onBookingSaved?.(savedBooking);
    } catch (error) {
      console.error('Failed to save booking option:', error);
    }
  };

  const removeSavedBooking = async (bookingId: string) => {
    try {
      await ExternalBookingService.removeSavedBookingOption(bookingId);
      setSavedBookings(prev => prev.filter(b => b.id !== bookingId));
    } catch (error) {
      console.error('Failed to remove booking:', error);
    }
  };

  const formatDuration = (duration: string) => {
    // Parse ISO 8601 duration (PT2H30M)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (!match) return duration;
    
    const hours = match[1] ? `${match[1]}h` : '';
    const minutes = match[2] ? `${match[2]}m` : '';
    return `${hours} ${minutes}`.trim();
  };

  const formatPrice = (price: { amount: string; currency: string }) => {
    const symbol = price.currency === 'EUR' ? '€' : price.currency === 'USD' ? '$' : price.currency;
    return `${symbol}${parseFloat(price.amount).toFixed(2)}`;
  };

  const themeClasses = {
    container: theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900',
    card: theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
    input: theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900',
    button: theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600',
    tab: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    activeTab: theme === 'dark' ? 'border-blue-500 text-blue-400' : 'border-blue-500 text-blue-600'
  };

  return (
    <div className={`${themeClasses.container} rounded-lg border p-6`}>
      <div className="mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Plane className="w-6 h-6" />
              External Booking Integration
            </h2>
            <p className="text-sm opacity-70">
              Search and save flight and hotel options for your trip
            </p>
          </div>
          <div className="ml-4">
            <ApiUsageMonitor theme={theme} />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={`flex border-b ${themeClasses.tab} mb-6`}>
        <button
          className={`px-4 py-2 font-medium border-b-2 ${
            activeTab === 'flights'
              ? themeClasses.activeTab
              : 'border-transparent opacity-60 hover:opacity-100'
          }`}
          onClick={() => setActiveTab('flights')}
        >
          <Plane className="w-4 h-4 inline-block mr-2" />
          Flights
        </button>
        <button
          className={`px-4 py-2 font-medium border-b-2 ml-8 ${
            activeTab === 'hotels'
              ? themeClasses.activeTab
              : 'border-transparent opacity-60 hover:opacity-100'
          }`}
          onClick={() => setActiveTab('hotels')}
        >
          <Building2 className="w-4 h-4 inline-block mr-2" />
          Hotels
        </button>
      </div>

      {/* Flight Search */}
      {activeTab === 'flights' && (
        <div className="space-y-6">
          <div className={`${themeClasses.card} border rounded-lg p-4`}>
            <h3 className="text-lg font-semibold mb-4">Search Flights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">From</label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    placeholder="Origin airport"
                    value={flightParams.origin}
                    onChange={(e) => {
                      setFlightParams(prev => ({ ...prev, origin: e.target.value }));
                      searchLocations(e.target.value);
                    }}
                    onFocus={() => searchLocations(flightParams.origin)}
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">To</label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    placeholder="Destination airport"
                    value={flightParams.destination}
                    onChange={(e) => {
                      setFlightParams(prev => ({ ...prev, destination: e.target.value }));
                      searchLocations(e.target.value);
                    }}
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Departure</label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.departureDate}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, departureDate: e.target.value }))}
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Return (optional)</label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.returnDate || ''}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, returnDate: e.target.value }))}
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Adults</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="9"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.adults}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                  />
                  <Users className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Class</label>
                <select
                  className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                  value={flightParams.travelClass}
                  onChange={(e) => setFlightParams(prev => ({ ...prev, travelClass: e.target.value as any }))}
                >
                  <option value="ECONOMY">Economy</option>
                  <option value="PREMIUM_ECONOMY">Premium Economy</option>
                  <option value="BUSINESS">Business</option>
                  <option value="FIRST">First</option>
                </select>
              </div>
            </div>

            <button
              className={`${themeClasses.button} text-white px-6 py-2 rounded-md font-medium flex items-center gap-2 disabled:opacity-50`}
              onClick={searchFlights}
              disabled={isLoading || !flightParams.origin || !flightParams.destination || !flightParams.departureDate}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Search Flights
                </>
              )}
            </button>
          </div>

          {/* Flight Results */}
          {flightResults.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Flight Options</h3>
              {flightResults.map((flight) => {
                const segment = flight.itineraries[0]?.segments[0];
                const isSaved = savedBookings.some(b => b.type === 'flight' && (b.externalData as FlightOffer).id === flight.id);
                
                return (
                  <div key={flight.id} className={`${themeClasses.card} border rounded-lg p-4`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="text-lg font-semibold">
                            {segment?.departure.iataCode} → {segment?.arrival.iataCode}
                          </div>
                          <div className="flex items-center gap-1 text-sm opacity-70">
                            <Clock className="w-3 h-3" />
                            {formatDuration(flight.itineraries[0]?.duration || '')}
                          </div>
                        </div>
                        <div className="text-sm opacity-70 mb-2">
                          Flight {segment?.carrierCode}{segment?.number} • {segment?.aircraft.code}
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span>{new Date(segment?.departure.at || '').toLocaleString()}</span>
                          <span>→</span>
                          <span>{new Date(segment?.arrival.at || '').toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold mb-2 flex items-center gap-1">
                          <Euro className="w-4 h-4" />
                          {parseFloat(flight.price.total).toFixed(2)}
                        </div>
                        <div className="text-sm opacity-70 mb-3">
                          {flight.numberOfBookableSeats} seats left
                        </div>
                        <button
                          className={`${
                            isSaved
                              ? 'bg-green-600 hover:bg-green-700'
                              : 'bg-gray-600 hover:bg-gray-700'
                          } text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2`}
                          onClick={() => saveBookingOption('flight', flight)}
                          disabled={isSaved}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3 h-3" />
                              Saved
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3 h-3" />
                              Save
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Hotel Search */}
      {activeTab === 'hotels' && (
        <div className="space-y-6">
          <div className={`${themeClasses.card} border rounded-lg p-4`}>
            <h3 className="text-lg font-semibold mb-4">Search Hotels</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    placeholder="City code (e.g., AMS)"
                    value={hotelParams.cityCode}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, cityCode: e.target.value }))}
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Check-in</label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.checkInDate}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, checkInDate: e.target.value }))}
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Check-out</label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.checkOutDate}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, checkOutDate: e.target.value }))}
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Adults</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.adults}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                  />
                  <Users className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
              </div>
            </div>

            <button
              className={`${themeClasses.button} text-white px-6 py-2 rounded-md font-medium flex items-center gap-2 disabled:opacity-50`}
              onClick={searchHotels}
              disabled={isLoading || !hotelParams.cityCode || !hotelParams.checkInDate || !hotelParams.checkOutDate}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Search Hotels
                </>
              )}
            </button>
          </div>

          {/* Hotel Results */}
          {hotelResults.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Hotel Options</h3>
              {hotelResults.map((hotel) => {
                const offer = hotel.offers[0];
                const isSaved = savedBookings.some(b => b.type === 'hotel' && (b.externalData as HotelOffer).hotel.hotelId === hotel.hotel.hotelId);
                
                return (
                  <div key={hotel.hotel.hotelId} className={`${themeClasses.card} border rounded-lg p-4`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="text-lg font-semibold">{hotel.hotel.name}</div>
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                className="w-3 h-3 text-yellow-400 fill-current" 
                              />
                            ))}
                          </div>
                        </div>
                        <div className="text-sm opacity-70 mb-2">
                          {offer?.room.type || 'Hotel Room'} • {hotel.hotel.cityCode}
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span>{offer?.checkInDate}</span>
                          <span>→</span>
                          <span>{offer?.checkOutDate}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold mb-2 flex items-center gap-1">
                          <Euro className="w-4 h-4" />
                          {parseFloat(offer?.price.total || '0').toFixed(2)}
                        </div>
                        <div className="text-sm opacity-70 mb-3">
                          per night
                        </div>
                        <button
                          className={`${
                            isSaved
                              ? 'bg-green-600 hover:bg-green-700'
                              : 'bg-gray-600 hover:bg-gray-700'
                          } text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2`}
                          onClick={() => saveBookingOption('hotel', hotel)}
                          disabled={isSaved}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3 h-3" />
                              Saved
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3 h-3" />
                              Save
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Saved Bookings */}
      {savedBookings.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-300">
          <h3 className="text-lg font-semibold mb-4">Saved Booking Options</h3>
          <div className="space-y-3">
            {savedBookings.map((booking) => (
              <div key={booking.id} className={`${themeClasses.card} border rounded-lg p-3 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  {booking.type === 'flight' ? (
                    <Plane className="w-4 h-4 opacity-60" />
                  ) : (
                    <Building2 className="w-4 h-4 opacity-60" />
                  )}
                  <div>
                    <div className="font-medium">{booking.title}</div>
                    <div className="text-sm opacity-70">
                      {formatPrice(booking.price)} • {booking.dates.from}
                      {booking.dates.to && ` → ${booking.dates.to}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    onClick={() => removeSavedBooking(booking.id)}
                    title="Remove saved booking"
                  >
                    ×
                  </button>
                  <ExternalLink className="w-4 h-4 opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingIntegration;