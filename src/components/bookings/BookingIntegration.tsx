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
  Euro,
  TrendingDown,
  Award,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { ExternalBookingService } from './externalBookingService';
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
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchSuccess, setSearchSuccess] = useState<string | null>(null);
  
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
  const [flightSearchMeta, setFlightSearchMeta] = useState<any>(null);
  const [isRealApiData, setIsRealApiData] = useState(true); // Track if data is from real API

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
      console.log(`Loaded ${bookings.length} saved bookings for trip ${tripId}`);
    } catch (error) {
      console.error('Failed to load saved bookings:', error);
      // Silently fail - user can still search and save new bookings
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
    // Reset previous messages
    setSearchError(null);
    setSearchSuccess(null);
    
    if (!flightParams.origin || !flightParams.destination || !flightParams.departureDate) {
      setSearchError('Please fill in all required fields: origin, destination, and departure date');
      return;
    }

    // Validate dates
    const departureDate = new Date(flightParams.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      setSearchError('Departure date cannot be in the past');
      return;
    }

    if (flightParams.returnDate) {
      const returnDate = new Date(flightParams.returnDate);
      if (returnDate <= departureDate) {
        setSearchError('Return date must be after departure date');
        return;
      }
    }

    // Validate passenger count
    if (!flightParams.adults || flightParams.adults < 1 || flightParams.adults > 9) {
      setSearchError('Number of adults must be between 1 and 9');
      return;
    }

    if (flightParams.children && (flightParams.children < 0 || flightParams.children > 8)) {
      setSearchError('Number of children must be between 0 and 8');
      return;
    }

    // Validate travel class
    const validClasses = ['ECONOMY'];
    if (!validClasses.includes(flightParams.travelClass || '')) {
      console.warn('Invalid travel class, defaulting to ECONOMY');
      setFlightParams(prev => ({ ...prev, travelClass: 'ECONOMY' }));
    }

    setIsLoading(true);
    try {
      console.log('Searching flights with params:', {
        ...flightParams,
        travelClass: flightParams.travelClass || 'ECONOMY'
      });
      
      // Check if we have API credentials
      const apiStatus = ExternalBookingService.getApiStatus();
      setIsRealApiData(apiStatus.hasCredentials && apiStatus.canMakeRealCalls);
      
      const response = await ExternalBookingService.searchFlights({
        ...flightParams,
        travelClass: flightParams.travelClass || 'ECONOMY'
      });
      
      console.log('Flight search response:', response);
      
      // Filter flights to show only those matching the destination airport
      const filteredFlights = (response.data || []).filter(flight => {
        const lastSegment = flight.itineraries[0]?.segments[flight.itineraries[0].segments.length - 1];
        return lastSegment?.arrival.iataCode === flightParams.destination;
      });
      
      setFlightResults(filteredFlights);
      setFlightSearchMeta(response.meta || null);
      
      if (response.data?.length === 0) {
        setSearchError('No flights found for your search criteria. Try different dates or airports.');
      } else {
        setSearchSuccess(`Found ${response.data?.length || 0} flight options!`);
        // Clear success message after 3 seconds
        setTimeout(() => setSearchSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Flight search failed:', error);
      setFlightResults([]);
      setFlightSearchMeta(null);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      if (errorMessage.includes('daily limit reached')) {
        setSearchError('Daily API limit reached for flight searches. Please try again tomorrow.');
      } else if (errorMessage.includes('API credentials missing')) {
        setSearchError('API credentials not configured. Please contact administrator.');
      } else {
        setSearchError('Failed to search flights. Please check your search criteria and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const searchHotels = async () => {
    // Reset previous messages
    setSearchError(null);
    setSearchSuccess(null);
    
    if (!hotelParams.cityCode || !hotelParams.checkInDate || !hotelParams.checkOutDate) {
      setSearchError('Please fill in all required fields: city, check-in date, and check-out date');
      return;
    }

    // Validate dates
    const checkInDate = new Date(hotelParams.checkInDate);
    const checkOutDate = new Date(hotelParams.checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkInDate < today) {
      setSearchError('Check-in date cannot be in the past');
      return;
    }

    if (checkOutDate <= checkInDate) {
      setSearchError('Check-out date must be after check-in date');
      return;
    }

    // Validate guest count
    if (!hotelParams.adults || hotelParams.adults < 1 || hotelParams.adults > 8) {
      setSearchError('Number of adults must be between 1 and 8');
      return;
    }

    if (!hotelParams.roomQuantity || hotelParams.roomQuantity < 1 || hotelParams.roomQuantity > 5) {
      setSearchError('Number of rooms must be between 1 and 5');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Searching hotels with params:', hotelParams);
      
      const response = await ExternalBookingService.searchHotels(hotelParams);
      
      console.log('Hotel search response:', response);
      setHotelResults(response.data || []);
      
      if (response.data?.length === 0) {
        setSearchError('No hotels found for your search criteria. Try different dates or location.');
      } else {
        setSearchSuccess(`Found ${response.data?.length || 0} hotel options!`);
        // Clear success message after 3 seconds
        setTimeout(() => setSearchSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Hotel search failed:', error);
      setHotelResults([]);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      if (errorMessage.includes('daily limit reached')) {
        setSearchError('Daily API limit reached for hotel searches. Please try again tomorrow.');
      } else if (errorMessage.includes('API credentials missing')) {
        setSearchError('API credentials not configured. Please contact administrator.');
      } else {
        setSearchError('Failed to search hotels. Please check your search criteria and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const saveBookingOption = async (type: 'flight' | 'hotel', data: FlightOffer | HotelOffer) => {
    setSearchError(null);
    setSearchSuccess(null);
    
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
      setSearchSuccess(`${type === 'flight' ? 'Flight' : 'Hotel'} saved successfully!`);
      setTimeout(() => setSearchSuccess(null), 3000);
      
      // Reload bookings from backend to ensure UI is up to date
      await loadSavedBookings();
      
      onBookingSaved?.(savedBooking);
    } catch (error) {
      console.error('Failed to save booking option:', error);
      setSearchError('Failed to save booking. Please try again.');
    }
  };

  const removeSavedBooking = async (bookingId: string) => {
    setSearchError(null);
    setSearchSuccess(null);
    
    try {
      const success = await ExternalBookingService.removeSavedBookingOption(bookingId);
      if (success) {
        setSavedBookings(prev => prev.filter(b => b.id !== bookingId));
        setSearchSuccess('Booking removed successfully');
        setTimeout(() => setSearchSuccess(null), 2000);
      } else {
        setSearchError('Failed to remove booking');
      }
    } catch (error) {
      console.error('Failed to remove booking:', error);
      setSearchError('Failed to remove booking. Please try again.');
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
    <div className="space-y-6">
      {/* Saved Bookings Section - Show First */}
      {savedBookings.length > 0 && (
        <div className={`${themeClasses.container} rounded-lg border p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5" />
              Saved Bookings ({savedBookings.length})
            </h3>
          </div>
          
          <div className="space-y-3">
            {savedBookings.map((booking) => (
              <div 
                key={booking.id} 
                className={`${themeClasses.card} border rounded-lg p-4 hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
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
                    
                    <div className="flex-1">
                      <div className="font-semibold text-base mb-1">{booking.title}</div>
                      <div className="text-sm opacity-70 mb-2">{booking.description}</div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 opacity-60" />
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
                            <MapPin className="w-3 h-3 opacity-60" />
                            <span>{booking.location.from} → {booking.location.to}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-lg">{formatPrice(booking.price)}</div>
                      <div className="text-xs opacity-60">
                        {booking.backendId ? 'Saved' : 'Local only'}
                      </div>
                    </div>
                    <button
                      className={`p-2 rounded-md transition-colors ${
                        theme === 'dark'
                          ? 'hover:bg-red-900/30 text-red-400'
                          : 'hover:bg-red-50 text-red-600'
                      }`}
                      onClick={() => removeSavedBooking(booking.id)}
                      title="Remove booking"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
          {/* Search Tips */}
          <div className={`${themeClasses.card} border rounded-lg p-4 bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-blue-900/20 to-purple-900/20 border-blue-800' 
              : 'from-blue-50 to-purple-50 border-blue-200'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500'
              }`}>
                <TrendingDown className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className={`font-semibold mb-2 ${
                  theme === 'dark' ? 'text-blue-300' : 'text-blue-900'
                }`}>
                  Find the Best Flight Deals
                </h3>
                <div className={`text-sm space-y-1 ${
                  theme === 'dark' ? 'text-blue-200' : 'text-blue-800'
                }`}>
                  <div>• Use airport codes (e.g., LAX, JFK, LHR) for better results</div>
                  <div>• Best prices are highlighted with badges</div>
                  <div>• Compare direct vs connecting flights</div>
                  <div>• Book early for better availability</div>
                </div>
              </div>
            </div>
          </div>

          <div className={`${themeClasses.card} border rounded-lg p-4`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plane className="w-5 h-5" />
              Search Flights
              <span className={`text-sm font-normal px-2 py-1 rounded ${
                theme === 'dark' ? 'bg-green-800 text-green-200' : 'bg-green-100 text-green-700'
              }`}>
                Economy Class Only
              </span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Departure Airport *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 pr-10 border rounded-md ${themeClasses.input}`}
                    placeholder="JFK, LAX, AMS (3-letter code)"
                    value={flightParams.origin}
                    onChange={(e) => {
                      setFlightParams(prev => ({ ...prev, origin: e.target.value }));
                      searchLocations(e.target.value);
                    }}
                    onFocus={() => searchLocations(flightParams.origin)}
                    required
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">✈️ Enter airport code (e.g., JFK for New York)</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Arrival Airport *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 pr-10 border rounded-md ${themeClasses.input}`}
                    placeholder="LHR, CDG, BCN (3-letter code)"
                    value={flightParams.destination}
                    onChange={(e) => {
                      setFlightParams(prev => ({ ...prev, destination: e.target.value }));
                      searchLocations(e.target.value);
                    }}
                    required
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">🌍 Enter destination airport (e.g., LHR for London)</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Departure Date *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.departureDate}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, departureDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">📅 When do you want to depart?</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Return Date
                  <span className="text-xs font-normal opacity-60">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.returnDate || ''}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, returnDate: e.target.value }))}
                    min={flightParams.departureDate || new Date().toISOString().split('T')[0]}
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">🔄 Leave empty for one-way trip</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Number of Adults *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="9"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={flightParams.adults}
                    onChange={(e) => setFlightParams(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                    required
                  />
                  <Users className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">👥 Age 18+ (Max 9 passengers)</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Travel Class</label>
                <div className={`w-full px-3 py-2 border rounded-md ${themeClasses.input} bg-gray-100 ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                } cursor-not-allowed flex items-center justify-between`}>
                  <span>Economy Class</span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    theme === 'dark' ? 'bg-blue-800 text-blue-200' : 'bg-blue-100 text-blue-700'
                  }`}>
                    Only option
                  </span>
                </div>
                <div className="text-xs opacity-60 mt-1">Standard seating and service</div>
              </div>
            </div>

            {/* Feedback Messages */}
            {searchError && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                theme === 'dark' ? 'bg-red-900/20 text-red-300 border border-red-800' : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{searchError}</span>
              </div>
            )}

            {searchSuccess && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                theme === 'dark' ? 'bg-green-900/20 text-green-300 border border-green-800' : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{searchSuccess}</span>
              </div>
            )}

            <button
              className={`${themeClasses.button} text-white px-6 py-2 rounded-md font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200`}
              onClick={searchFlights}
              disabled={isLoading || !flightParams.origin || !flightParams.destination || !flightParams.departureDate}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Searching Flights...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Search {flightParams.adults + (flightParams.children || 0)} Passenger{(flightParams.adults + (flightParams.children || 0)) > 1 ? 's' : ''} • Economy
                </>
              )}
            </button>
          </div>

          {/* Flight Results */}
          {flightResults.length > 0 && (
            <div className="space-y-4">
              {/* Data Source Indicator */}
              <div className={`p-3 rounded-lg border ${
                isRealApiData 
                  ? (theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200')
                  : (theme === 'dark' ? 'bg-orange-900/20 border-orange-800' : 'bg-orange-50 border-orange-200')
              }`}>
                <div className="flex items-center gap-2">
                  {isRealApiData ? (
                    <>
                      <CheckCircle className={`w-5 h-5 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
                      <div>
                        <div className={`font-semibold ${theme === 'dark' ? 'text-green-300' : 'text-green-700'}`}>
                          ✅ Live Data from Amadeus API
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-green-200' : 'text-green-600'}`}>
                          Real-time flight prices and availability from external API
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertCircle className={`w-5 h-5 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
                      <div>
                        <div className={`font-semibold ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
                          ⚠️ Demo/Mock Data
                        </div>
                        <div className={`text-sm ${theme === 'dark' ? 'text-orange-200' : 'text-orange-600'}`}>
                          API credentials not configured - showing sample data for demonstration
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Flight Options ({flightResults.length})</h3>
                {flightSearchMeta?.bestPriceAnalysis && (
                  <div className="flex items-center gap-4 text-sm">
                    <div className={`flex items-center gap-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                      <TrendingDown className="w-4 h-4" />
                      <span>Best: €{flightSearchMeta.bestPriceAnalysis.lowestPrice}</span>
                    </div>
                    <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Avg: €{flightSearchMeta.bestPriceAnalysis.averagePrice}
                    </div>
                  </div>
                )}
              </div>
              
              {flightResults.map((flight) => {
                const firstSegment = flight.itineraries[0]?.segments[0];
                const lastSegment = flight.itineraries[0]?.segments[flight.itineraries[0].segments.length - 1];
                const totalStops = flight.itineraries[0]?.segments.length - 1;
                const isSaved = savedBookings.some(b => b.type === 'flight' && (b.externalData as FlightOffer).id === flight.id);
                const price = parseFloat(flight.price.total);
                
                return (
                  <div key={flight.id} className={`${themeClasses.card} border rounded-lg p-4 relative overflow-hidden ${
                    flight.isBestPrice ? 'ring-2 ring-green-500' : ''
                  }`}>
                    {/* Best Price Badge */}
                    {flight.isBestPrice && (
                      <div className="absolute top-0 right-0 bg-green-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        BEST PRICE
                      </div>
                    )}
                    
                    {/* Savings Badge */}
                    {flight.savingsFromBest && flight.savingsFromBest > 0 && (
                      <div className="absolute top-0 left-0 bg-orange-500 text-white px-2 py-1 text-xs rounded-br-lg">
                        +€{flight.savingsFromBest.toFixed(2)} vs best
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center gap-4 mb-3">
                          <div className="text-lg font-semibold flex items-center gap-2">
                            {firstSegment?.departure.iataCode} → {lastSegment?.arrival.iataCode}
                            {firstSegment?.departure.iataCode} → {lastSegment?.arrival.iataCode}
                            {totalStops === 0 ? (
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                theme === 'dark' ? 'bg-green-800 text-green-200' : 'bg-green-100 text-green-700'
                              }`}>
                                Direct
                              </span>
                            ) : (
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                theme === 'dark' ? 'bg-orange-800 text-orange-200' : 'bg-orange-100 text-orange-700'
                              }`}>
                                {totalStops} stop{totalStops > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-sm opacity-70">
                            <Clock className="w-3 h-3" />
                            {formatDuration(flight.itineraries[0]?.duration || '')}
                          </div>
                        </div>
                        
                        <div className="text-sm opacity-70 mb-2 flex items-center gap-2">
                          <span>Flight {firstSegment?.carrierCode}{firstSegment?.number}</span>
                          <span>•</span>
                          <span>{firstSegment?.aircraft.code}</span>
                          <span>•</span>
                          <span className={`flex items-center gap-1 ${
                            flight.numberOfBookableSeats <= 3 
                              ? (theme === 'dark' ? 'text-red-400' : 'text-red-600')
                              : (theme === 'dark' ? 'text-gray-400' : 'text-gray-600')
                          }`}>
                            {flight.numberOfBookableSeats <= 3 && <AlertCircle className="w-3 h-3" />}
                            {flight.numberOfBookableSeats} seat{flight.numberOfBookableSeats !== 1 ? 's' : ''} left
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="font-medium opacity-80">Departure</div>
                            <div>{new Date(firstSegment?.departure.at || '').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            <div className="text-xs opacity-60">{new Date(firstSegment?.departure.at || '').toLocaleDateString()}</div>
                          </div>
                          <div>
                            <div className="font-medium opacity-80">Arrival</div>
                            <div>{new Date(lastSegment?.arrival.at || '').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                            <div className="text-xs opacity-60">{new Date(lastSegment?.arrival.at || '').toLocaleDateString()}</div>
                          </div>
                        </div>
                        
                        {/* Additional flight details */}
                        <div className="mt-3 flex items-center gap-4 text-xs">
                          <span className={`px-2 py-1 rounded ${
                            theme === 'dark' ? 'bg-blue-800 text-blue-200' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin || 'Economy'}
                          </span>
                          <span className={`px-2 py-1 rounded ${
                            theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                          }`}>
                            Fare: {flight.travelerPricings[0]?.fareDetailsBySegment[0]?.fareBasis}
                          </span>
                        </div>

                        {/* Route Segments */}
                        <div className="flex items-center gap-2 text-xs mt-1 opacity-80">
                          {flight.itineraries[0]?.segments.map((seg, idx, arr) => (
                            <React.Fragment key={idx}>
                              <span>{seg.departure.iataCode}</span>
                              <span>→</span>
                              {idx === arr.length - 1 ? <span>{seg.arrival.iataCode}</span> : null}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-2xl font-bold mb-1 flex items-center gap-1">
                          <Euro className="w-5 h-5" />
                          {price.toFixed(2)}
                        </div>
                        <div className="text-xs opacity-60 mb-1">
                          Base: €{parseFloat(flight.price.base || '0').toFixed(2)}
                        </div>
                        {flight.priceRank && (
                          <div className="text-xs mb-3">
                            Price rank: #{flight.priceRank} of {flightResults.length}
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          <button
                            className={`w-full ${
                              isSaved
                                ? 'bg-green-600 hover:bg-green-700'
                                : theme === 'dark'
                                  ? 'bg-blue-600 hover:bg-blue-700'
                                  : 'bg-blue-500 hover:bg-blue-600'
                            } text-white px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors`}
                            onClick={() => saveBookingOption('flight', flight)}
                            disabled={isSaved}
                          >
                            {isSaved ? (
                              <>
                                <CheckCircle className="w-4 h-4" />
                                Saved
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-4 h-4" />
                                Save Option
                              </>
                            )}
                          </button>
                          
                          <button className={`w-full border ${
                            theme === 'dark' 
                              ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          } px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors`}>
                            <ExternalLink className="w-4 h-4" />
                            View Details
                          </button>
                        </div>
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
          {/* Search Tips */}
          <div className={`${themeClasses.card} border rounded-lg p-4 bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-purple-900/20 to-blue-900/20 border-purple-800' 
              : 'from-purple-50 to-blue-50 border-purple-200'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                theme === 'dark' ? 'bg-purple-600' : 'bg-purple-500'
              }`}>
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className={`font-semibold mb-2 ${
                  theme === 'dark' ? 'text-purple-300' : 'text-purple-900'
                }`}>
                  Find the Best Hotel Deals
                </h3>
                <div className={`text-sm space-y-1 ${
                  theme === 'dark' ? 'text-purple-200' : 'text-purple-800'
                }`}>
                  <div>• Use city codes (e.g., NYC, LON, PAR) or city names</div>
                  <div>• Check availability for your exact travel dates</div>
                  <div>• Compare prices across different room types</div>
                  <div>• Book early for better rates and availability</div>
                </div>
              </div>
            </div>
          </div>

          <div className={`${themeClasses.card} border rounded-lg p-4`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Search Hotels
              <span className={`text-sm font-normal px-2 py-1 rounded ${
                theme === 'dark' ? 'bg-green-800 text-green-200' : 'bg-green-100 text-green-700'
              }`}>
                Demo Data Available
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  City/Location *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className={`w-full px-3 py-2 pr-10 border rounded-md ${themeClasses.input}`}
                    placeholder="NYC, LON, PAR (3-letter code)"
                    value={hotelParams.cityCode}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, cityCode: e.target.value }))}
                    required
                  />
                  <MapPin className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">🏛️ Enter city code (e.g., LON for London)</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Check-in Date *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.checkInDate}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, checkInDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">📍 When do you arrive?</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Check-out Date *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.checkOutDate}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, checkOutDate: e.target.value }))}
                    min={hotelParams.checkInDate || new Date().toISOString().split('T')[0]}
                    required
                  />
                  <Calendar className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">🚪 When do you leave?</div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Number of Rooms *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="5"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.roomQuantity}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, roomQuantity: parseInt(e.target.value) || 1 }))}
                    required
                  />
                  <Building2 className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">🚪 How many rooms? (Max 5)</div>
              </div>
            </div>

            {/* Guests Section */}
            <div className="grid grid-cols-1 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Number of Guests *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className={`w-full px-3 py-2 border rounded-md ${themeClasses.input}`}
                    value={hotelParams.adults}
                    onChange={(e) => setHotelParams(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                    required
                  />
                  <Users className="absolute right-3 top-2.5 w-4 h-4 opacity-50" />
                </div>
                <div className="text-xs opacity-60 mt-1">👥 Adults age 18+ per room (Max 8)</div>
              </div>
            </div>

            {/* Feedback Messages */}
            {searchError && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                theme === 'dark' ? 'bg-red-900/20 text-red-300 border border-red-800' : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{searchError}</span>
              </div>
            )}

            {searchSuccess && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                theme === 'dark' ? 'bg-green-900/20 text-green-300 border border-green-800' : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{searchSuccess}</span>
              </div>
            )}

            <button
              className={`${themeClasses.button} text-white px-6 py-2 rounded-md font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200`}
              onClick={searchHotels}
              disabled={isLoading || !hotelParams.cityCode || !hotelParams.checkInDate || !hotelParams.checkOutDate}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Searching Hotels...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Search {hotelParams.roomQuantity} Room{hotelParams.roomQuantity > 1 ? 's' : ''} • {hotelParams.adults} Guest{hotelParams.adults > 1 ? 's' : ''}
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
      </div>
    </div>
  );
};

export default BookingIntegration;