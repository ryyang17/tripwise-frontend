// Types for external booking APIs (flights and hotels)

// Flight-related types
export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children?: number;
  travelClass?: 'ECONOMY';
}

export interface FlightOffer {
  id: string;
  oneWay: boolean;
  lastTicketingDate?: string;
  numberOfBookableSeats: number;
  itineraries: FlightItinerary[];
  price: {
    currency: string;
    total: string;
    base?: string;
    fees?: FlightFee[];
  };
  pricingOptions?: {
    fareType: string[];
    includedCheckedBagsOnly: boolean;
  };
  validatingAirlineCodes: string[];
  travelerPricings: TravelerPricing[];
  // Best price analysis properties
  isBestPrice?: boolean;
  savingsFromBest?: number;
  priceRank?: number;
}

export interface FlightItinerary {
  duration: string;
  segments: FlightSegment[];
}

export interface FlightSegment {
  departure: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  arrival: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  carrierCode: string;
  number: string;
  aircraft: {
    code: string;
  };
  operating?: {
    carrierCode: string;
  };
  duration: string;
  id: string;
  numberOfStops: number;
  blacklistedInEU: boolean;
}

export interface FlightFee {
  amount: string;
  type: string;
}

export interface TravelerPricing {
  travelerId: string;
  fareOption: string;
  travelerType: string;
  price: {
    currency: string;
    total: string;
    base: string;
  };
  fareDetailsBySegment: FareDetails[];
}

export interface FareDetails {
  segmentId: string;
  cabin: string;
  fareBasis: string;
  brandedFare?: string;
  class: string;
  includedCheckedBags?: {
    quantity: number;
  };
}

// Hotel-related types
export interface HotelSearchParams {
  cityCode: string;
  checkInDate: string;
  checkOutDate: string;
  roomQuantity: number;
  adults: number;
  childAges?: number[];
  priceRange?: string;
  currency?: string;
  paymentPolicy?: string;
  boardType?: string;
}

export interface HotelOffer {
  hotel: {
    type: string;
    hotelId: string;
    chainCode: string;
    dupeId: string;
    name: string;
    cityCode: string;
    latitude: number;
    longitude: number;
  };
  available: boolean;
  offers: RoomOffer[];
  self?: string;
}

export interface RoomOffer {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  rateCode?: string;
  rateFamilyEstimated?: {
    code: string;
    type: string;
  };
  category?: string;
  description?: {
    text: string;
    lang?: string;
  };
  commission?: {
    percentage: string;
  };
  boardType?: string;
  room: {
    type: string;
    typeEstimated?: {
      category: string;
      beds: number;
      bedType: string;
    };
    description?: {
      text: string;
      lang?: string;
    };
  };
  guests?: {
    adults: number;
    childAges?: number[];
  };
  price: {
    currency: string;
    base?: string;
    total: string;
    variations?: {
      average?: {
        base: string;
      };
      changes?: PriceChange[];
    };
  };
  policies?: {
    paymentType?: string;
    cancellation?: {
      type: string;
      amount?: string;
      numberOfNights?: number;
      percentage?: string;
      deadline?: string;
    };
  };
  self?: string;
}

export interface PriceChange {
  startDate: string;
  endDate: string;
  currency: string;
  sellingTotal: string;
  total: string;
  base: string;
  markups?: Markup[];
}

export interface Markup {
  amount: string;
}

// Location and airport data
export interface Airport {
  type: string;
  subType: string;
  name: string;
  detailedName: string;
  id: string;
  self: {
    href: string;
    methods: string[];
  };
  timeZoneOffset: string;
  iataCode: string;
  geoCode: {
    latitude: number;
    longitude: number;
  };
  address: {
    cityName: string;
    cityCode: string;
    countryName: string;
    countryCode: string;
    regionCode: string;
  };
  analytics?: {
    travelers: {
      score: number;
    };
  };
}

export interface City {
  type: string;
  subType: string;
  name: string;
  detailedName: string;
  id: string;
  self: {
    href: string;
    methods: string[];
  };
  timeZoneOffset: string;
  iataCode: string;
  geoCode: {
    latitude: number;
    longitude: number;
  };
  address: {
    cityName: string;
    cityCode: string;
    countryName: string;
    countryCode: string;
    regionCode: string;
  };
}

// Saved booking information (linked to trips)
// This structure is used in frontend and synced with backend via apiBooking service
export interface SavedBookingOption {
  id: string; 
  tripId: number;
  type: 'flight' | 'hotel';
  title: string;
  description: string;
  price: {
    amount: string;
    currency: string;
  };
  dates: {
    from: string;
    to?: string;
  };
  location: {
    from?: string;
    to?: string;
    city?: string;
  };
  externalData: FlightOffer | HotelOffer; // Full Amadeus API response
  bookingUrl?: string;
  notes?: string;
  isBooked: boolean;
  savedAt: string;
  updatedAt?: string;
  backendId?: number; // Backend booking ID (when synced)
}

// API response wrapper types
export interface FlightSearchResponse {
  meta: {
    count: number;
    links?: {
      self: string;
    };
    bestPriceAnalysis?: {
      lowestPrice: string;
      highestPrice: string;
      averagePrice: string;
      totalOptions: number;
    };
  };
  data: FlightOffer[];
  dictionaries?: {
    locations: Record<string, Airport>;
    aircraft: Record<string, string>;
    currencies: Record<string, string>;
    carriers: Record<string, string>;
  };
}

export interface HotelSearchResponse {
  data: HotelOffer[];
}

export interface LocationSearchResponse {
  meta: {
    count: number;
    links?: {
      self: string;
    };
  };
  data: (Airport | City)[];
}

// API error types
export interface BookingAPIError {
  error: {
    status: number;
    code: string;
    title: string;
    detail?: string;
    source?: {
      parameter?: string;
      pointer?: string;
    };
  };
}