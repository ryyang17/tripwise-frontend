import {
  FlightSearchParams,
  FlightSearchResponse,
  HotelSearchParams,
  HotelSearchResponse,
  LocationSearchResponse,
  SavedBookingOption,
  FlightOffer,
  HotelOffer
} from '../types/booking';

// Configuration for external APIs
const API_CONFIG = {
  // Amadeus Test API (free tier available)
  AMADEUS: {
    BASE_URL: 'https://test.api.amadeus.com',
    CLIENT_ID: process.env.REACT_APP_AMADEUS_CLIENT_ID || 'demo',
    CLIENT_SECRET: process.env.REACT_APP_AMADEUS_CLIENT_SECRET || 'demo'
  },
  // Alternative free APIs as fallbacks
  AVIATIONSTACK: {
    BASE_URL: 'http://api.aviationstack.com/v1',
    API_KEY: process.env.REACT_APP_AVIATIONSTACK_KEY || 'demo'
  },
  // Mock API for development
  MOCK_ENABLED: process.env.REACT_APP_USE_MOCK_BOOKING === 'true',
  // Usage limits for free APIs
  DAILY_LIMITS: {
    FLIGHTS: 20,        // Max flight searches per day
    HOTELS: 15,         // Max hotel searches per day
    LOCATIONS: 50       // Max location searches per day
  }
};

interface UsageStats {
  flights: number;
  hotels: number;
  locations: number;
  lastReset: string;
}

class ExternalBookingService {
  private static accessToken: string | null = null;
  private static tokenExpiry: Date | null = null;

  /**
   * Get current usage stats from localStorage
   */
  private static getUsageStats(): UsageStats {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem('tripwise_api_usage');
    
    if (stored) {
      const usage = JSON.parse(stored) as UsageStats;
      if (usage.lastReset === today) {
        return usage;
      }
    }
    
    // Reset daily usage
    const newUsage: UsageStats = {
      flights: 0,
      hotels: 0,
      locations: 0,
      lastReset: today
    };
    
    localStorage.setItem('tripwise_api_usage', JSON.stringify(newUsage));
    return newUsage;
  }

  /**
   * Check if we can make an API call (within limits)
   */
  private static canMakeApiCall(type: 'flights' | 'hotels' | 'locations'): boolean {
    const usage = this.getUsageStats();
    const limits = API_CONFIG.DAILY_LIMITS;
    
    switch (type) {
      case 'flights':
        return usage.flights < limits.FLIGHTS;
      case 'hotels':
        return usage.hotels < limits.HOTELS;
      case 'locations':
        return usage.locations < limits.LOCATIONS;
      default:
        return false;
    }
  }

  /**
   * Increment usage counter
   */
  private static incrementUsage(type: 'flights' | 'hotels' | 'locations'): void {
    const usage = this.getUsageStats();
    usage[type]++;
    localStorage.setItem('tripwise_api_usage', JSON.stringify(usage));
  }

  /**
   * Get remaining API calls for the day
   */
  static getRemainingCalls(): { flights: number; hotels: number; locations: number } {
    const usage = this.getUsageStats();
    const limits = API_CONFIG.DAILY_LIMITS;
    
    return {
      flights: Math.max(0, limits.FLIGHTS - usage.flights),
      hotels: Math.max(0, limits.HOTELS - usage.hotels),
      locations: Math.max(0, limits.LOCATIONS - usage.locations)
    };
  }

  /**
   * Get access token for Amadeus API
   */
  private static async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await fetch(`${API_CONFIG.AMADEUS.BASE_URL}/v1/security/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: API_CONFIG.AMADEUS.CLIENT_ID,
          client_secret: API_CONFIG.AMADEUS.CLIENT_SECRET
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get access token');
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.tokenExpiry = new Date(Date.now() + data.expires_in * 1000);
      
      return this.accessToken!;
    } catch (error) {
      console.warn('Failed to authenticate with Amadeus API:', error);
      throw new Error('API authentication failed');
    }
  }

  /**
   * Search for flights
   */
  static async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    // Check if we should use mock data or if we've hit limits
    if (API_CONFIG.MOCK_ENABLED || !this.canMakeApiCall('flights')) {
      console.log('Using mock flight data - either mock enabled or daily limit reached');
      return this.getMockFlightData(params);
    }

    try {
      // Increment usage counter
      this.incrementUsage('flights');
      const token = await this.getAccessToken();
      
      const queryParams = new URLSearchParams({
        originLocationCode: params.origin,
        destinationLocationCode: params.destination,
        departureDate: params.departureDate,
        adults: params.adults.toString(),
        max: '10' // Limit results
      });

      if (params.returnDate) {
        queryParams.append('returnDate', params.returnDate);
      }
      if (params.children) {
        queryParams.append('children', params.children.toString());
      }
      if (params.travelClass) {
        queryParams.append('travelClass', params.travelClass);
      }

      const response = await fetch(
        `${API_CONFIG.AMADEUS.BASE_URL}/v2/shopping/flight-offers?${queryParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Flight search failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('Flight search failed, using mock data:', error);
      return this.getMockFlightData(params);
    }
  }

  /**
   * Search for hotels
   */
  static async searchHotels(params: HotelSearchParams): Promise<HotelSearchResponse> {
    // Check if we should use mock data or if we've hit limits
    if (API_CONFIG.MOCK_ENABLED || !this.canMakeApiCall('hotels')) {
      console.log('Using mock hotel data - either mock enabled or daily limit reached');
      return this.getMockHotelData(params);
    }

    try {
      // Increment usage counter
      this.incrementUsage('hotels');
      const token = await this.getAccessToken();
      
      const queryParams = new URLSearchParams({
        cityCode: params.cityCode,
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        roomQuantity: params.roomQuantity.toString(),
        adults: params.adults.toString(),
        radius: '5',
        radiusUnit: 'KM',
        ratings: '1,2,3,4,5',
        hotelSource: 'ALL'
      });

      const response = await fetch(
        `${API_CONFIG.AMADEUS.BASE_URL}/v3/shopping/hotel-offers?${queryParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Hotel search failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('Hotel search failed, using mock data:', error);
      return this.getMockHotelData(params);
    }
  }

  /**
   * Search for airports and cities
   */
  static async searchLocations(keyword: string): Promise<LocationSearchResponse> {
    // Check if we should use mock data or if we've hit limits
    if (API_CONFIG.MOCK_ENABLED || !this.canMakeApiCall('locations')) {
      console.log('Using mock location data - either mock enabled or daily limit reached');
      return this.getMockLocationData(keyword);
    }

    try {
      // Increment usage counter
      this.incrementUsage('locations');
      const token = await this.getAccessToken();
      
      const response = await fetch(
        `${API_CONFIG.AMADEUS.BASE_URL}/v1/reference-data/locations?subType=AIRPORT,CITY&keyword=${encodeURIComponent(keyword)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Location search failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('Location search failed, using mock data:', error);
      return this.getMockLocationData(keyword);
    }
  }

  /**
   * Mock flight data for development/demo
   */
  private static getMockFlightData(params: FlightSearchParams): FlightSearchResponse {
    const mockOffers: FlightOffer[] = [
      {
        id: 'mock-flight-1',
        oneWay: !params.returnDate,
        numberOfBookableSeats: 9,
        itineraries: [
          {
            duration: 'PT2H30M',
            segments: [
              {
                departure: {
                  iataCode: params.origin,
                  at: `${params.departureDate}T08:00:00`
                },
                arrival: {
                  iataCode: params.destination,
                  at: `${params.departureDate}T10:30:00`
                },
                carrierCode: 'BA',
                number: '1234',
                aircraft: {
                  code: '320'
                },
                duration: 'PT2H30M',
                id: 'segment-1',
                numberOfStops: 0,
                blacklistedInEU: false
              }
            ]
          }
        ],
        price: {
          currency: 'EUR',
          total: '156.80',
          base: '120.00'
        },
        validatingAirlineCodes: ['BA'],
        travelerPricings: [
          {
            travelerId: '1',
            fareOption: 'STANDARD',
            travelerType: 'ADULT',
            price: {
              currency: 'EUR',
              total: '156.80',
              base: '120.00'
            },
            fareDetailsBySegment: [
              {
                segmentId: 'segment-1',
                cabin: 'ECONOMY',
                fareBasis: 'EOWFR',
                class: 'E'
              }
            ]
          }
        ]
      },
      {
        id: 'mock-flight-2',
        oneWay: !params.returnDate,
        numberOfBookableSeats: 4,
        itineraries: [
          {
            duration: 'PT3H15M',
            segments: [
              {
                departure: {
                  iataCode: params.origin,
                  at: `${params.departureDate}T14:15:00`
                },
                arrival: {
                  iataCode: params.destination,
                  at: `${params.departureDate}T17:30:00`
                },
                carrierCode: 'LH',
                number: '5678',
                aircraft: {
                  code: '738'
                },
                duration: 'PT3H15M',
                id: 'segment-2',
                numberOfStops: 0,
                blacklistedInEU: false
              }
            ]
          }
        ],
        price: {
          currency: 'EUR',
          total: '203.45',
          base: '165.00'
        },
        validatingAirlineCodes: ['LH'],
        travelerPricings: [
          {
            travelerId: '1',
            fareOption: 'STANDARD',
            travelerType: 'ADULT',
            price: {
              currency: 'EUR',
              total: '203.45',
              base: '165.00'
            },
            fareDetailsBySegment: [
              {
                segmentId: 'segment-2',
                cabin: 'ECONOMY',
                fareBasis: 'TOWFR',
                class: 'T'
              }
            ]
          }
        ]
      }
    ];

    return {
      meta: {
        count: mockOffers.length
      },
      data: mockOffers,
      dictionaries: {
        locations: {},
        aircraft: {
          '320': 'AIRBUS A320',
          '738': 'BOEING 737-800'
        },
        currencies: {
          'EUR': 'Euro'
        },
        carriers: {
          'BA': 'British Airways',
          'LH': 'Lufthansa'
        }
      }
    };
  }

  /**
   * Mock hotel data for development/demo
   */
  private static getMockHotelData(params: HotelSearchParams): HotelSearchResponse {
    const mockOffers: HotelOffer[] = [
      {
        hotel: {
          type: 'hotel',
          hotelId: 'mock-hotel-1',
          chainCode: 'HI',
          dupeId: '123456789',
          name: 'Grand Plaza Hotel',
          cityCode: params.cityCode,
          latitude: 52.3676,
          longitude: 4.9041
        },
        available: true,
        offers: [
          {
            id: 'offer-1',
            checkInDate: params.checkInDate,
            checkOutDate: params.checkOutDate,
            room: {
              type: 'STANDARD_ROOM',
              typeEstimated: {
                category: 'STANDARD_ROOM',
                beds: 1,
                bedType: 'DOUBLE'
              }
            },
            guests: {
              adults: params.adults
            },
            price: {
              currency: 'EUR',
              total: '125.00',
              base: '100.00'
            },
            policies: {
              paymentType: 'guarantee',
              cancellation: {
                type: 'FULL_STAY'
              }
            }
          }
        ]
      },
      {
        hotel: {
          type: 'hotel',
          hotelId: 'mock-hotel-2',
          chainCode: 'AC',
          dupeId: '987654321',
          name: 'City Boutique Inn',
          cityCode: params.cityCode,
          latitude: 52.3580,
          longitude: 4.8995
        },
        available: true,
        offers: [
          {
            id: 'offer-2',
            checkInDate: params.checkInDate,
            checkOutDate: params.checkOutDate,
            room: {
              type: 'SUPERIOR_ROOM',
              typeEstimated: {
                category: 'SUPERIOR_ROOM',
                beds: 1,
                bedType: 'QUEEN'
              }
            },
            guests: {
              adults: params.adults
            },
            price: {
              currency: 'EUR',
              total: '89.50',
              base: '75.00'
            },
            policies: {
              paymentType: 'deposit',
              cancellation: {
                type: 'FULL_STAY',
                deadline: params.checkInDate
              }
            }
          }
        ]
      }
    ];

    return {
      data: mockOffers
    };
  }

  /**
   * Mock location data for development/demo
   */
  private static getMockLocationData(keyword: string): LocationSearchResponse {
    const mockLocations = [
      {
        type: 'location',
        subType: 'AIRPORT',
        name: 'Amsterdam Schiphol Airport',
        detailedName: 'Amsterdam/NL:Amsterdam Schiphol Airport',
        id: 'AAMSTERDAMAMS',
        self: {
          href: 'https://test.api.amadeus.com/v1/reference-data/locations/AAMSTERDAMAMS',
          methods: ['GET']
        },
        timeZoneOffset: '+02:00',
        iataCode: 'AMS',
        geoCode: {
          latitude: 52.31,
          longitude: 4.77
        },
        address: {
          cityName: 'Amsterdam',
          cityCode: 'AMS',
          countryName: 'Netherlands',
          countryCode: 'NL',
          regionCode: 'EUROP'
        }
      },
      {
        type: 'location',
        subType: 'CITY',
        name: 'Amsterdam',
        detailedName: 'Amsterdam/NL',
        id: 'CAMSTERDAM',
        self: {
          href: 'https://test.api.amadeus.com/v1/reference-data/locations/CAMSTERDAM',
          methods: ['GET']
        },
        timeZoneOffset: '+02:00',
        iataCode: 'AMS',
        geoCode: {
          latitude: 52.37,
          longitude: 4.89
        },
        address: {
          cityName: 'Amsterdam',
          cityCode: 'AMS',
          countryName: 'Netherlands',
          countryCode: 'NL',
          regionCode: 'EUROP'
        }
      }
    ];

    // Filter based on keyword
    const filtered = mockLocations.filter(loc => 
      loc.name.toLowerCase().includes(keyword.toLowerCase()) ||
      loc.iataCode.toLowerCase().includes(keyword.toLowerCase()) ||
      loc.address.cityName.toLowerCase().includes(keyword.toLowerCase())
    );

    return {
      meta: {
        count: filtered.length
      },
      data: filtered
    };
  }

  /**
   * Save a booking option to local storage (in a real app, this would be sent to backend)
   */
  static async saveBookingOption(option: Omit<SavedBookingOption, 'id' | 'savedAt'>): Promise<SavedBookingOption> {
    const savedOption: SavedBookingOption = {
      ...option,
      id: `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      savedAt: new Date().toISOString()
    };

    try {
      const existing = localStorage.getItem('tripwise_saved_bookings');
      const bookings = existing ? JSON.parse(existing) : [];
      bookings.push(savedOption);
      localStorage.setItem('tripwise_saved_bookings', JSON.stringify(bookings));
      return savedOption;
    } catch (error) {
      console.error('Failed to save booking option:', error);
      throw new Error('Failed to save booking option');
    }
  }

  /**
   * Get saved booking options for a trip
   */
  static async getSavedBookingOptions(tripId: number): Promise<SavedBookingOption[]> {
    try {
      const existing = localStorage.getItem('tripwise_saved_bookings');
      const bookings = existing ? JSON.parse(existing) : [];
      return bookings.filter((booking: SavedBookingOption) => booking.tripId === tripId);
    } catch (error) {
      console.error('Failed to get saved booking options:', error);
      return [];
    }
  }

  /**
   * Remove a saved booking option
   */
  static async removeSavedBookingOption(optionId: string): Promise<boolean> {
    try {
      const existing = localStorage.getItem('tripwise_saved_bookings');
      const bookings = existing ? JSON.parse(existing) : [];
      const filtered = bookings.filter((booking: SavedBookingOption) => booking.id !== optionId);
      localStorage.setItem('tripwise_saved_bookings', JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to remove booking option:', error);
      return false;
    }
  }

  /**
   * Update booking status (mark as booked)
   */
  static async updateBookingStatus(optionId: string, isBooked: boolean, notes?: string): Promise<SavedBookingOption | null> {
    try {
      const existing = localStorage.getItem('tripwise_saved_bookings');
      const bookings = existing ? JSON.parse(existing) : [];
      const bookingIndex = bookings.findIndex((booking: SavedBookingOption) => booking.id === optionId);
      
      if (bookingIndex === -1) return null;

      bookings[bookingIndex].isBooked = isBooked;
      bookings[bookingIndex].updatedAt = new Date().toISOString();
      if (notes !== undefined) {
        bookings[bookingIndex].notes = notes;
      }

      localStorage.setItem('tripwise_saved_bookings', JSON.stringify(bookings));
      return bookings[bookingIndex];
    } catch (error) {
      console.error('Failed to update booking status:', error);
      return null;
    }
  }
}

export { ExternalBookingService };