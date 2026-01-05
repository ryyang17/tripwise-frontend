// Map data types matching backend API

export interface MapData {
  id: number;
  provider: string;
  waypoints?: string; // JSON string of waypoint coordinates
  distance?: string;
  duration?: string;
  location?: string;
  rawPayload: string; // Full map state as JSON string
  userId: number;
  tripId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMapRequest {
  provider: string;
  waypoints?: string;
  distance?: string;
  duration?: string;
  location?: string;
  rawPayload: string;
}

export interface MapResponse {
  id: number;
  provider: string;
  waypoints?: string;
  distance?: string;
  duration?: string;
  location?: string;
  rawPayload: string;
  userId: number;
  tripId?: number;
  createdAt: string;
  updatedAt: string;
}

// Frontend map state structure
export interface MapState {
  waypoints: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    order: number;
  }>;
  routeInfo?: {
    totalDistance: number;
    totalDuration: number;
    instructions: string[];
  };
  provider: string; // 'openrouteservice', 'openstreetmap', etc.
}
