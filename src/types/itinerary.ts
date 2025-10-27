// Location interface for map integration
export interface Location {
    address: string;
    latitude?: number;
    longitude?: number;
    placeId?: string; // Google Places ID for better integration
}

export interface Activity {
    activityId?: number;
    tripId: number;
    name: string;
    description: string;
    date?: string; // Activity date (YYYY-MM-DD format)
    time?: string; // Made optional to match backend (HH:MM format)
    location: string; // Keep as string for backward compatibility
    locationDetails?: Location; // New detailed location info
    estimatedCost: number;
    createdDate?: string;
}

export interface CreateActivityDto {
    tripId: number;
    name: string;
    description: string;
    date?: string; // Optional activity date
    time?: string; // Made optional to match backend expectations
    location: string;
    locationDetails?: Location;
    estimatedCost: number;
}

export interface UpdateActivityDto extends CreateActivityDto {
    activityId: number;
}