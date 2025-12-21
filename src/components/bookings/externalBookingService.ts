// External Booking Service with Amadeus API Integration and Usage Monitoring
import {
  FlightSearchParams,
  HotelSearchParams,
  FlightSearchResponse,
  HotelSearchResponse,
  LocationSearchResponse,
  FlightOffer,
  SavedBookingOption
} from '../../types/booking';
import apiBooking from '../../services/apiBooking';

// API Usage Tracking Interface
interface ApiUsageStats {
  flights: { used: number; limit: number; lastReset: string };
  hotels: { used: number; limit: number; lastReset: string };
  locations: { used: number; limit: number; lastReset: string };
}

// Configuration
const API_CONFIG = {
  AMADEUS_BASE_URL: 'https://test.api.amadeus.com',
  DAILY_LIMITS: {
    flights: 20,
    hotels: 15,
    locations: 50
  },
  USE_MOCK: false, // Always use real API, no mock data
  CLIENT_ID: process.env.REACT_APP_AMADEUS_CLIENT_ID,
  CLIENT_SECRET: process.env.REACT_APP_AMADEUS_CLIENT_SECRET
};

class ExternalBookingService {
  private static accessToken: string | null = null;
  private static tokenExpiresAt: number = 0;
  private static usageStats: ApiUsageStats | null = null;

  // Initialize usage tracking
  private static initUsageTracking(): ApiUsageStats {
    const stored = localStorage.getItem('booking_api_usage');
    const today = new Date().toDateString();
    
    if (stored) {
      const parsed = JSON.parse(stored);
      // Reset if it's a new day
      if (parsed.flights.lastReset !== today) {
        return this.resetDailyUsage();
      }
      return parsed;
    }
    
    return this.resetDailyUsage();
  }

  private static resetDailyUsage(): ApiUsageStats {
    const today = new Date().toDateString();
    const stats: ApiUsageStats = {
      flights: { used: 0, limit: API_CONFIG.DAILY_LIMITS.flights, lastReset: today },
      hotels: { used: 0, limit: API_CONFIG.DAILY_LIMITS.hotels, lastReset: today },
      locations: { used: 0, limit: API_CONFIG.DAILY_LIMITS.locations, lastReset: today }
    };
    
    localStorage.setItem('booking_api_usage', JSON.stringify(stats));
    this.usageStats = stats;
    return stats;
  }

  private static getUsageStats(): ApiUsageStats {
    if (!this.usageStats) {
      this.usageStats = this.initUsageTracking();
    }
    return this.usageStats;
  }

  private static incrementUsage(type: 'flights' | 'hotels' | 'locations'): void {
    const stats = this.getUsageStats();
    stats[type].used += 1;
    localStorage.setItem('booking_api_usage', JSON.stringify(stats));
    this.usageStats = stats;
  }

  public static getRemainingCalls(): { flights: number; hotels: number; locations: number } {
    const stats = this.getUsageStats();
    return {
      flights: Math.max(0, stats.flights.limit - stats.flights.used),
      hotels: Math.max(0, stats.hotels.limit - stats.hotels.used),
      locations: Math.max(0, stats.locations.limit - stats.locations.used)
    };
  }

  public static getUsagePercentage(): { flights: number; hotels: number; locations: number } {
    const stats = this.getUsageStats();
    return {
      flights: (stats.flights.used / stats.flights.limit) * 100,
      hotels: (stats.hotels.used / stats.hotels.limit) * 100,
      locations: (stats.locations.used / stats.locations.limit) * 100
    };
  }

  public static isNearingLimit(type: 'flights' | 'hotels' | 'locations', threshold: number = 80): boolean {
    const percentage = this.getUsagePercentage();
    return percentage[type] >= threshold;
  }

  public static resetUsageStats(): void {
    this.resetDailyUsage();
    console.log('API usage statistics have been reset');
  }

  private static canMakeCall(type: 'flights' | 'hotels' | 'locations'): boolean {
    if (!API_CONFIG.CLIENT_ID || !API_CONFIG.CLIENT_SECRET) {
      console.log(`No API credentials configured for ${type}`);
      return false;
    }
    
    const remaining = this.getRemainingCalls();
    if (remaining[type] <= 0) {
      console.log(`Daily limit reached for ${type} (${API_CONFIG.DAILY_LIMITS[type]} calls). No more searches available today.`);
      return false;
    }
    
    console.log(`${type} API calls remaining: ${remaining[type]}/${API_CONFIG.DAILY_LIMITS[type]}`);
    return true;
  }

  // Amadeus API Authentication
  private static async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    if (!API_CONFIG.CLIENT_ID || !API_CONFIG.CLIENT_SECRET) {
      throw new Error('Amadeus API credentials not configured');
    }

    const response = await fetch(`${API_CONFIG.AMADEUS_BASE_URL}/v1/security/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: API_CONFIG.CLIENT_ID,
        client_secret: API_CONFIG.CLIENT_SECRET,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to authenticate with Amadeus API');
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiresAt = Date.now() + (data.expires_in * 1000) - 60000; // 1 minute buffer

    return this.accessToken!;
  }

  // Helper function to convert common city names/codes to valid IATA codes
  private static normalizeLocationCode(code: string): string {
    const locationMap: Record<string, string> = {
      // Major cities
      'paris': 'PAR',
      'london': 'LON', 
      'newyork': 'NYC',
      'nyc': 'JFK',
      'new york': 'JFK',
      'amsterdam': 'AMS',
      'madrid': 'MAD',
      'rome': 'FCO',
      'berlin': 'BER',
      'tokyo': 'NRT',
      'sydney': 'SYD',
      'dubai': 'DXB',
      'barcelona': 'BCN',
      'milan': 'MXP',
      'frankfurt': 'FRA',
      'munich': 'MUC',
      'vienna': 'VIE',
      'zurich': 'ZUR',
      'brussels': 'BRU',
      'lisbon': 'LIS',
      'stockholm': 'ARN',
      'copenhagen': 'CPH',
      'oslo': 'OSL',
      'helsinki': 'HEL',
      'prague': 'PRG',
      'budapest': 'BUD',
      'warsaw': 'WAW',
      'moscow': 'SVO',
      'istanbul': 'IST',
      'athens': 'ATH',
      'dublin': 'DUB',
      'edinburgh': 'EDI',
      'glasgow': 'GLA',
      'manchester': 'MAN',
      'birmingham': 'BHX',
      'liverpool': 'LPL',
      'bristol': 'BRS',
      'leeds': 'LBA',
      'newcastle': 'NCL',
      'belfast': 'BFS',
      'cardiff': 'CWL',
      // Already correct IATA codes
      'par': 'PAR',
      'lon': 'LON',
      'jfk': 'JFK',
      'lhr': 'LHR',
      'cdg': 'CDG',
      'ams': 'AMS',
      'mad': 'MAD',
      'fco': 'FCO',
      'ber': 'BER',
      'nrt': 'NRT',
      'syd': 'SYD',
      'dxb': 'DXB',
      'lax': 'LAX',
      'ord': 'ORD',
      'dfw': 'DFW',
      'mia': 'MIA'
    };

    const normalized = code.toLowerCase().trim();
    
    if (locationMap[normalized]) {
      return locationMap[normalized];
    }
    
    if (code.length === 3) {
      return code.toUpperCase();
    }
    
    console.warn(`Location code "${code}" not recognized. Using as-is. Expected 3-letter IATA code.`);
    return code.toUpperCase();
  }

  // API Methods
  public static async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    if (!this.canMakeCall('flights')) {
      throw new Error('Cannot search flights: API credentials missing or daily limit reached');
    }

    try {
      const normalizedOrigin = this.normalizeLocationCode(params.origin);
      const normalizedDestination = this.normalizeLocationCode(params.destination);
      
      this.incrementUsage('flights');
      const token = await this.getAccessToken();
      
      const searchParams = new URLSearchParams({
        originLocationCode: normalizedOrigin,
        destinationLocationCode: normalizedDestination,
        departureDate: params.departureDate,
        adults: params.adults.toString(),
        max: '10'
      });

      if (params.returnDate) {
        searchParams.append('returnDate', params.returnDate);
      }
      if (params.children) {
        searchParams.append('children', params.children.toString());
      }
      if (params.travelClass) {
        searchParams.append('travelClass', params.travelClass);
      }

      const response = await fetch(
        `${API_CONFIG.AMADEUS_BASE_URL}/v2/shopping/flight-offers?${searchParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        console.log(`Flight API error: ${response.status} ${response.statusText} for route: ${normalizedOrigin} -> ${normalizedDestination}`);
        throw new Error(`Flight search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.data || data.data.length === 0) {
        return {
          meta: { count: 0 },
          data: []
        };
      }

      const flights = data.data.sort((a: FlightOffer, b: FlightOffer) => 
        parseFloat(a.price.total) - parseFloat(b.price.total)
      );
      
      const lowestPrice = parseFloat(flights[0].price.total);
      
      flights.forEach((flight: FlightOffer, index: number) => {
        const currentPrice = parseFloat(flight.price.total);
        flight.isBestPrice = index === 0;
        flight.savingsFromBest = currentPrice - lowestPrice;
        flight.priceRank = index + 1;
      });

      data.data = flights;
      data.meta.bestPriceAnalysis = {
        lowestPrice: flights[0].price.total,
        highestPrice: flights[flights.length - 1].price.total,
        averagePrice: (flights.reduce((sum: number, f: FlightOffer) => sum + parseFloat(f.price.total), 0) / flights.length).toFixed(2),
        totalOptions: flights.length
      };

      return data;
    } catch (error) {
      console.error('Flight search API error:', error);
      throw error;
    }
  }

  public static async searchHotels(params: HotelSearchParams): Promise<HotelSearchResponse> {
    if (!this.canMakeCall('hotels')) {
      throw new Error('Cannot search hotels: API credentials missing or daily limit reached');
    }

    try {
      this.incrementUsage('hotels');
      const token = await this.getAccessToken();
      
      // Normalize city code to valid IATA format
      const normalizedCityCode = this.normalizeLocationCode(params.cityCode);
      
      const hotelListParams = new URLSearchParams({
        cityCode: normalizedCityCode,
        radius: '20',
        radiusUnit: 'KM',
        hotelSource: 'ALL'
      });
      
      const hotelListResponse = await fetch(
        `${API_CONFIG.AMADEUS_BASE_URL}/v1/reference-data/locations/hotels/by-city?${hotelListParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!hotelListResponse.ok) {
        console.log(`Hotel list API error: ${hotelListResponse.status} ${hotelListResponse.statusText} for city: ${normalizedCityCode}`);
        throw new Error(`Hotel search failed: ${hotelListResponse.status} ${hotelListResponse.statusText}`);
      }

      const hotelListData = await hotelListResponse.json();

      if (!hotelListData.data || hotelListData.data.length === 0) {
        return { data: [] };
      }

      const hotelIds = hotelListData.data.slice(0, 10).map((hotel: any) => hotel.hotelId);
      
      const offersParams = new URLSearchParams({
        hotelIds: hotelIds.join(','),
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        roomQuantity: params.roomQuantity.toString(),
        adults: params.adults.toString()
      });

      if (params.childAges && params.childAges.length > 0) {
        offersParams.append('childAges', params.childAges.join(','));
      }
      if (params.currency) {
        offersParams.append('currency', params.currency);
      }
      
      const offersResponse = await fetch(
        `${API_CONFIG.AMADEUS_BASE_URL}/v3/shopping/hotel-offers?${offersParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!offersResponse.ok) {
        throw new Error(`Hotel offers search failed: ${offersResponse.status} ${offersResponse.statusText}`);
      }

      const offersData = await offersResponse.json();
      
      if (!offersData.data || offersData.data.length === 0) {
        return { data: [] };
      }

      return offersData;
    } catch (error) {
      console.error('Hotel search API error:', error);
      throw error;
    }
  }

  public static async searchLocations(keyword: string): Promise<LocationSearchResponse> {
    if (!this.canMakeCall('locations')) {
      throw new Error('Cannot search locations: API credentials missing or daily limit reached');
    }

    try {
      this.incrementUsage('locations');
      const token = await this.getAccessToken();
      
      const response = await fetch(
        `${API_CONFIG.AMADEUS_BASE_URL}/v1/reference-data/locations?subType=AIRPORT,CITY&keyword=${encodeURIComponent(keyword)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Location search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Location search API error:', error);
      throw error;
    }
  }

  // Saved Bookings Management (Backend Integration)
  public static async saveBookingOption(booking: Omit<SavedBookingOption, 'id' | 'savedAt'>): Promise<SavedBookingOption> {
    const savedBooking: SavedBookingOption = {
      ...booking,
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      savedAt: new Date().toISOString()
    };

    try {
      // Save to backend
      const backendResponse = await apiBooking.createBooking(savedBooking);
      
      // Update with backend ID
      savedBooking.id = backendResponse.id.toString();
      savedBooking.backendId = backendResponse.id;
      
      console.log('Booking saved to backend:', backendResponse);
      return savedBooking;
    } catch (error) {
      console.error('Failed to save booking to backend:', error);
      
      // Fallback: save to localStorage only
      console.warn('Falling back to localStorage storage');
      const existingBookings = await this.getSavedBookingOptions(booking.tripId);
      const updatedBookings = [...existingBookings, savedBooking];
      localStorage.setItem(`trip_bookings_${booking.tripId}`, JSON.stringify(updatedBookings));
      
      return savedBooking;
    }
  }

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

  // Utility Methods
  public static isUsingMockData(): boolean {
    return !this.hasApiCredentials();
  }

  public static hasApiCredentials(): boolean {
    return !!(API_CONFIG.CLIENT_ID && API_CONFIG.CLIENT_SECRET);
  }

  public static debugApiStatus(): void {
    const status = this.getApiStatus();
    console.log('=== BOOKING API STATUS ===');
    console.log('Has credentials:', status.hasCredentials);
    console.log('Daily usage remaining:', status.remaining);
    console.log('Usage percentage:', status.usage);
    console.log('Can make API calls:', status.canMakeRealCalls);
    console.log('==========================');
  }

  public static getApiStatus(): { 
    mock: boolean; 
    hasCredentials: boolean; 
    remaining: any;
    canMakeRealCalls: boolean;
    usage: any;
  } {
    const hasCredentials = this.hasApiCredentials();
    const remaining = this.getRemainingCalls();
    const usage = this.getUsagePercentage();
    const canMakeRealCalls = hasCredentials && !API_CONFIG.USE_MOCK;
    
    return {
      mock: this.isUsingMockData(),
      hasCredentials,
      remaining,
      canMakeRealCalls,
      usage
    };
  }
}

export { ExternalBookingService };