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
    time: string;
    location: string; // Keep as string for backward compatibility
    locationDetails?: Location; // New detailed location info
    estimatedCost: number;
    createdDate?: string;
}

export interface CreateActivityDto {
    tripId: number;
    name: string;
    description: string;
    time: string;
    location: string;
    locationDetails?: Location;
    estimatedCost: number;
}

export interface UpdateActivityDto extends CreateActivityDto {
    activityId: number;
}