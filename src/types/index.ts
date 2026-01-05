export type View = 'dashboard' | 'create' | 'edit' | 'list' | 'profile'| 'budgetManager'| 'trips' | 'itinerary';

export type Transportation = 'plane' | 'car' | 'bus' | 'train';

export type Theme = 'dark' | 'light';

// Re-export User types
export type { User, UserProfile, CreateUserRequest, UpdateUserRequest } from './User';

// Re-export TripParticipant types
export type { TripParticipant, SharedExpenseSplit, CreateSharedExpenseDto } from './TripParticipant';

// Re-export Booking types
export type { 
  FlightSearchParams, 
  HotelSearchParams, 
  FlightOffer, 
  HotelOffer, 
  SavedBookingOption,
  FlightSearchResponse,
  HotelSearchResponse,
  LocationSearchResponse
} from './booking';

// Re-export Map types
export type {
  MapData,
  CreateMapRequest,
  MapResponse,
  MapState
} from './map';

// Helper function to safely convert string to Transportation type
export const toTransportation = (value: string | Transportation): Transportation => {
  const validTransportations: Transportation[] = ['plane', 'car', 'bus', 'train'];
  const normalized = value.toLowerCase() as Transportation;
  return validTransportations.includes(normalized) ? normalized : 'plane';
};

// Helper function to check if a trip is active based on endDate
export const isTripActive = (endDate: string): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset to start of day for accurate comparison
  const tripEndDate = new Date(endDate);
  tripEndDate.setHours(0, 0, 0, 0);
  return tripEndDate >= today;
};

export interface Trip {
  tripId: number;
  userId: number;
  tripName: string;
  startDate: string;  // Will be converted to/from LocalDate
  endDate: string;    // Will be converted to/from LocalDate
  destination: string;
  destinationCoords?: { lat: number; lng: number }; // New for map integration
  description: string;
  transportation: string;  // Backend sends string, we convert it to Transportation
  createdDate: string; // Will be converted to/from LocalDateTime
  isActive: boolean;  // READ ONLY - Berekend door backend op basis van endDate
}

export interface CreateTripDto {
  userId: number;
  tripName: string;
  startDate: string;
  endDate: string;
  destination: string;
  destinationCoords?: { lat: number; lng: number };
  description: string;
  transportation: Transportation;
  // isActive NIET meesturen - wordt automatisch berekend door backend
}

export interface UpdateTripDto extends CreateTripDto {
  tripId: number;
  // isActive NIET meesturen - wordt automatisch berekend door backend
}