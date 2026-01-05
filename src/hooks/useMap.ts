import { useState, useCallback } from 'react';
import { MapResponse, MapState } from '../types/map';
import * as mapService from '../services/apiMap';

interface UseMapResult {
  maps: MapResponse[];
  currentMap: MapResponse | null;
  loading: boolean;
  error: string | null;
  createMap: (tripId: number, mapState: MapState) => Promise<MapResponse | null>;
  updateMap: (mapId: number, mapState: MapState) => Promise<MapResponse | null>;
  deleteMap: (mapId: number) => Promise<boolean>;
  loadMapsByTrip: (tripId: number) => Promise<void>;
  loadMapById: (mapId: number) => Promise<void>;
  loadAllMaps: () => Promise<void>;
  clearError: () => void;
}

export const useMap = (): UseMapResult => {
  const [maps, setMaps] = useState<MapResponse[]>([]);
  const [currentMap, setCurrentMap] = useState<MapResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createMap = useCallback(async (tripId: number, mapState: MapState): Promise<MapResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const newMap = await mapService.createMap(tripId, mapState);
      setMaps(prev => [...prev, newMap]);
      setCurrentMap(newMap);
      return newMap;
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to create map';
      setError(errorMsg);
      console.error('Create map error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateMap = useCallback(async (mapId: number, mapState: MapState): Promise<MapResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const updatedMap = await mapService.updateMap(mapId, mapState);
      setMaps(prev => prev.map(m => m.id === mapId ? updatedMap : m));
      if (currentMap?.id === mapId) {
        setCurrentMap(updatedMap);
      }
      return updatedMap;
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to update map';
      setError(errorMsg);
      console.error('Update map error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [currentMap]);

  const deleteMap = useCallback(async (mapId: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await mapService.deleteMap(mapId);
      setMaps(prev => prev.filter(m => m.id !== mapId));
      if (currentMap?.id === mapId) {
        setCurrentMap(null);
      }
      return true;
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to delete map';
      setError(errorMsg);
      console.error('Delete map error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [currentMap]);

  const loadMapsByTrip = useCallback(async (tripId: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const fetchedMaps = await mapService.getMapsByTrip(tripId);
      setMaps(fetchedMaps);
      if (fetchedMaps.length > 0) {
        setCurrentMap(fetchedMaps[0]);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to load maps';
      setError(errorMsg);
      console.error('Load maps by trip error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMapById = useCallback(async (mapId: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const map = await mapService.getMapById(mapId);
      setCurrentMap(map);
      // Also add to maps list if not already present
      setMaps(prev => {
        const exists = prev.some(m => m.id === mapId);
        return exists ? prev : [...prev, map];
      });
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to load map';
      setError(errorMsg);
      console.error('Load map by id error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAllMaps = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const fetchedMaps = await mapService.getAllMaps();
      setMaps(fetchedMaps);
    } catch (err: any) {
      const errorMsg = err.response?.data || err.message || 'Failed to load maps';
      setError(errorMsg);
      console.error('Load all maps error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    maps,
    currentMap,
    loading,
    error,
    createMap,
    updateMap,
    deleteMap,
    loadMapsByTrip,
    loadMapById,
    loadAllMaps,
    clearError
  };
};
