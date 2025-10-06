export type View = 'dashboard' | 'create' | 'edit' | 'list' | 'profile'| 'budgetManager'| 'trips' | 'itinerary';

export interface Trip {
  tripId: number;
  userId: number;
  tripName: string;
  startDate: string;  // Will be converted to/from LocalDate
  endDate: string;    // Will be converted to/from LocalDate
  destination: string;
  description: string;
  transportation: string;
  createdDate: string; // Will be converted to/from LocalDateTime
  isActive: boolean;
}

export interface CreateTripDto {
  userId: number;
  tripName: string;
  startDate: string;
  endDate: string;
  destination: string;
  description: string;
  transportation: string;
}

export interface UpdateTripDto extends CreateTripDto {
  tripId: number;
  isActive: boolean;
}