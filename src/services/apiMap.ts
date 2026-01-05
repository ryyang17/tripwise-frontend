import api from './axiosConfig';
import { CreateMapRequest, MapResponse, MapState } from '../types/map';

/**
 * Map API Service
 * Handles all map-related API calls to the backend
 */

// Create a new map for a specific trip
export const createMap = async (tripId: number, mapState: MapState): Promise<MapResponse> => {
  const request: CreateMapRequest = {
    provider: mapState.provider,
    waypoints: JSON.stringify(mapState.waypoints),
    distance: mapState.routeInfo ? mapState.routeInfo.totalDistance.toString() : undefined,
    duration: mapState.routeInfo ? mapState.routeInfo.totalDuration.toString() : undefined,
    location: mapState.waypoints.length > 0 ? mapState.waypoints[0].name : undefined,
    rawPayload: JSON.stringify(mapState)
  };

  const response = await api.post<MapResponse>(`/api/trips/${tripId}/maps`, request);
  return response.data;
};

// Get all maps for a specific trip
export const getMapsByTrip = async (tripId: number): Promise<MapResponse[]> => {
  const response = await api.get<MapResponse[]>(`/api/trips/${tripId}/maps`);
  return response.data;
};

// Get a specific map by ID
export const getMapById = async (mapId: number): Promise<MapResponse> => {
  const response = await api.get<MapResponse>(`/api/maps/${mapId}`);
  return response.data;
};

// Get all maps for the current user
export const getAllMaps = async (): Promise<MapResponse[]> => {
  const response = await api.get<MapResponse[]>('/api/maps');
  return response.data;
};

// Update an existing map
export const updateMap = async (mapId: number, mapState: MapState): Promise<MapResponse> => {
  const request: CreateMapRequest = {
    provider: mapState.provider,
    waypoints: JSON.stringify(mapState.waypoints),
    distance: mapState.routeInfo ? mapState.routeInfo.totalDistance.toString() : undefined,
    duration: mapState.routeInfo ? mapState.routeInfo.totalDuration.toString() : undefined,
    location: mapState.waypoints.length > 0 ? mapState.waypoints[0].name : undefined,
    rawPayload: JSON.stringify(mapState)
  };

  const response = await api.put<MapResponse>(`/api/maps/${mapId}`, request);
  return response.data;
};

// Delete a map
export const deleteMap = async (mapId: number): Promise<void> => {
  await api.delete(`/api/maps/${mapId}`);
};

// Parse map state from backend response
export const parseMapState = (mapResponse: MapResponse): MapState | null => {
  try {
    return JSON.parse(mapResponse.rawPayload) as MapState;
  } catch (error) {
    console.error('Failed to parse map state:', error);
    return null;
  }
};
