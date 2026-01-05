import React, { useState, useEffect, useCallback } from 'react';
import { Plus, X, MapPin, Route, Clock, Navigation, Save, FolderOpen } from 'lucide-react';
import LeafletMapComponent from './LeafletMapComponent';
import { Location } from '../../types/itinerary';
import { Theme } from '../../types';
import { RouteService } from '../../services/routeService';
import { useMap } from '../../hooks/useMap';
import { MapState } from '../../types/map';
import { parseMapState } from '../../services/apiMap';

interface RoutePlannerProps {
  theme: Theme;
  tripId?: number; // Add tripId for saving maps
  tripDestination?: string;
  tripDestinationCoords?: { lat: number; lng: number };
  activities?: Array<{
    id: string;
    name: string;
    location: string;
    locationDetails?: Location;
    time: string;
    date?: string;
  }>;
  onRouteUpdate?: (waypoints: Array<{ lat: number; lng: number; name: string; id: string }>) => void;
}

interface Waypoint {
  id: string;
  name: string;
  location: Location;
  order: number;
  estimatedTravelTime?: string;
}

interface RouteInfo {
  totalDistance: number;
  totalDuration: number;
  instructions: string[];
}

const RoutePlanner: React.FC<RoutePlannerProps> = ({
  theme,
  tripId,
  tripDestination,
  tripDestinationCoords,
  activities = [],
  onRouteUpdate
}) => {
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [isAddingWaypoint, setIsAddingWaypoint] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [currentMapId, setCurrentMapId] = useState<number | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);

  // Use the map hook for backend integration
  const {
    maps,
    loading: mapLoading,
    error: mapError,
    createMap,
    updateMap,
    loadMapsByTrip
  } = useMap();

  // Initialize with trip destination if available
  useEffect(() => {
    if (tripDestination && tripDestinationCoords && waypoints.length === 0) {
      const destinationWaypoint: Waypoint = {
        id: 'destination',
        name: tripDestination,
        location: {
          address: tripDestination,
          latitude: tripDestinationCoords.lat,
          longitude: tripDestinationCoords.lng
        },
        order: 0
      };
      setWaypoints([destinationWaypoint]);
    }
  }, [tripDestination, tripDestinationCoords, waypoints.length]);

  // Initialize with activity locations - sorted by date and time
  useEffect(() => {
    if (activities.length > 0 && waypoints.length <= 1) {
      const sortedActivities = [...activities]
        .filter(activity => activity.locationDetails?.latitude && activity.locationDetails?.longitude)
        .sort((a, b) => {
          // First sort by date
          const dateA = a.date || '9999-12-31';
          const dateB = b.date || '9999-12-31';
          if (dateA !== dateB) {
            return dateA.localeCompare(dateB);
          }
          // Then sort by time
          const timeA = a.time || '23:59';
          const timeB = b.time || '23:59';
          return timeA.localeCompare(timeB);
        });

      const activityWaypoints: Waypoint[] = sortedActivities.map((activity, index) => ({
        id: activity.id,
        name: `${activity.name}${activity.date ? ` (${new Date(activity.date).toLocaleDateString()})` : ''}${activity.time ? ` - ${activity.time}` : ''}`,
        location: activity.locationDetails!,
        order: waypoints.length + index
      }));
      
      setWaypoints(prev => [...prev, ...activityWaypoints]);
    }
  }, [activities, waypoints.length]);

  const calculateRoute = useCallback(async () => {
    if (waypoints.length >= 2) {
      setIsCalculatingRoute(true);
      try {
        const routePoints = waypoints.map(wp => ({
          lat: wp.location.latitude!,
          lng: wp.location.longitude!
        }));
        
        const route = await RouteService.calculateRoute(routePoints);
        if (route) {
          setRouteInfo({
            totalDistance: route.distance,
            totalDuration: route.duration,
            instructions: route.instructions || []
          });
        }
      } catch (error) {
        console.error('Failed to calculate route:', error);
        setRouteInfo(null);
      } finally {
        setIsCalculatingRoute(false);
      }
    } else {
      setRouteInfo(null);
    }
  }, [waypoints]);

  useEffect(() => {
    calculateRoute();
  }, [calculateRoute]);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
  };

  const addWaypoint = () => {
    if (selectedLocation) {
      const newWaypoint: Waypoint = {
        id: `waypoint_${Date.now()}`,
        name: selectedLocation.address,
        location: selectedLocation,
        order: waypoints.length
      };
      setWaypoints(prev => [...prev, newWaypoint]);
      setSelectedLocation(null);
      setIsAddingWaypoint(false);
    }
  };

  const removeWaypoint = (id: string) => {
    setWaypoints(prev => prev.filter(wp => wp.id !== id).map((wp, index) => ({ ...wp, order: index })));
  };

  const reorderWaypoints = (dragIndex: number, hoverIndex: number) => {
    const draggedWaypoint = waypoints[dragIndex];
    const newWaypoints = [...waypoints];
    newWaypoints.splice(dragIndex, 1);
    newWaypoints.splice(hoverIndex, 0, draggedWaypoint);
    setWaypoints(newWaypoints.map((wp, index) => ({ ...wp, order: index })));
  };

  const moveWaypointUp = (index: number) => {
    if (index > 0) {
      reorderWaypoints(index, index - 1);
    }
  };

  const moveWaypointDown = (index: number) => {
    if (index < waypoints.length - 1) {
      reorderWaypoints(index, index + 1);
    }
  };

  // Load maps for this trip on mount
  useEffect(() => {
    if (tripId) {
      loadMapsByTrip(tripId);
    }
  }, [tripId, loadMapsByTrip]);

  // Save map to backend
  const handleSaveMap = async () => {
    if (!tripId) {
      alert('Cannot save map: No trip ID provided');
      return;
    }

    const mapState: MapState = {
      waypoints: waypoints.map(wp => ({
        id: wp.id,
        name: wp.name,
        lat: wp.location.latitude!,
        lng: wp.location.longitude!,
        order: wp.order
      })),
      routeInfo: routeInfo ? {
        totalDistance: routeInfo.totalDistance,
        totalDuration: routeInfo.totalDuration,
        instructions: routeInfo.instructions
      } : undefined,
      provider: 'openrouteservice'
    };

    try {
      if (currentMapId) {
        // Update existing map
        await updateMap(currentMapId, mapState);
      } else {
        // Create new map
        const newMap = await createMap(tripId, mapState);
        if (newMap) {
          setCurrentMapId(newMap.id);
        }
      }
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save map:', err);
    }
  };

  // Load a saved map
  const handleLoadMap = (mapId: number) => {
    const selectedMap = maps.find(m => m.id === mapId);
    if (selectedMap) {
      const mapState = parseMapState(selectedMap);
      if (mapState) {
        // Restore waypoints
        const restoredWaypoints: Waypoint[] = mapState.waypoints.map(wp => ({
          id: wp.id,
          name: wp.name,
          location: {
            address: wp.name,
            latitude: wp.lat,
            longitude: wp.lng
          },
          order: wp.order
        }));
        setWaypoints(restoredWaypoints);
        
        // Restore route info
        if (mapState.routeInfo) {
          setRouteInfo(mapState.routeInfo);
        }
        
        setCurrentMapId(selectedMap.id);
        setShowLoadModal(false);
      }
    }
  };

  // Prepare markers for map
  const markers = waypoints.map((waypoint, index) => ({
    position: {
      lat: waypoint.location.latitude!,
      lng: waypoint.location.longitude!
    },
    title: `${index + 1}. ${waypoint.name}`,
    id: waypoint.id
  }));

  // Prepare waypoints for route calculation
  const routeWaypoints = waypoints
    .filter(wp => wp.location.latitude && wp.location.longitude)
    .map(wp => ({
      lat: wp.location.latitude!,
      lng: wp.location.longitude!
    }));

  // Update parent component when route changes
  useEffect(() => {
    if (onRouteUpdate && waypoints.length > 0) {
      const routeData = waypoints.map(wp => ({
        lat: wp.location.latitude!,
        lng: wp.location.longitude!,
        name: wp.name,
        id: wp.id
      }));
      onRouteUpdate(routeData);
    }
  }, [waypoints, onRouteUpdate]);

  return (
    <div className={`space-y-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Route className="w-6 h-6 mr-2" />
            Daily Route Planner
          </h2>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Plan your daily route and optimize travel between activities
          </p>
          {activities.length > 0 && (
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
              {activities.filter(a => a.locationDetails?.latitude && a.locationDetails?.longitude).length} of {activities.length} activities have location data
            </p>
          )}
          {showSaveSuccess && (
            <p className="text-xs mt-1 text-green-500">✓ Map saved successfully!</p>
          )}
          {mapError && (
            <p className="text-xs mt-1 text-red-500">Error: {mapError}</p>
          )}
        </div>
        <div className="flex space-x-2">
          {tripId && (
            <>
              <button
                onClick={() => setShowLoadModal(true)}
                disabled={mapLoading}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-gray-600 hover:bg-gray-700 text-white disabled:bg-gray-800'
                    : 'bg-gray-500 hover:bg-gray-600 text-white disabled:bg-gray-400'
                } transition-colors`}
                title="Load saved map"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Saved Routes</span>
              </button>
              <button
                onClick={handleSaveMap}
                disabled={mapLoading || waypoints.length === 0}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-800'
                    : 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-400'
                } transition-colors`}
                title="Save map to backend"
              >
                <Save className="w-4 h-4" />
                <span>{currentMapId ? 'Update' : 'Save'}</span>
              </button>
            </>
          )}
          <button
            onClick={() => setIsAddingWaypoint(true)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            } transition-colors`}
          >
            <Plus className="w-4 h-4" />
            <span>Add Location</span>
          </button>
        </div>
      </div>

      {/* Load Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`rounded-lg p-6 max-w-md w-full mx-4 ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Load Saved Map</h3>
              <button
                onClick={() => setShowLoadModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {maps.length === 0 ? (
              <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                No saved maps found for this trip.
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {maps.map((map) => (
                  <button
                    key={map.id}
                    onClick={() => handleLoadMap(map.id)}
                    className={`w-full text-left p-3 rounded-lg border ${
                      currentMapId === map.id
                        ? theme === 'dark'
                          ? 'bg-blue-900 border-blue-600'
                          : 'bg-blue-100 border-blue-500'
                        : theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 hover:bg-slate-600'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    } transition-colors`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">
                          {map.location || 'Untitled Map'}
                        </p>
                      </div>
                      {currentMapId === map.id && (
                        <span className="text-blue-500 text-xs"> Current</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowLoadModal(false)}
              className={`w-full mt-4 px-4 py-2 rounded-lg ${
                theme === 'dark'
                  ? 'bg-slate-600 hover:bg-slate-500 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              } transition-colors`}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waypoints List */}
        <div className="lg:col-span-1">
          <div className={`rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg p-4`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Route Stops ({waypoints.length})
            </h3>
            
            {waypoints.length === 0 ? (
              <p className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                No stops added yet. Click "Add Location" to start planning your route.
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {waypoints.map((waypoint, index) => (
                  <div
                    key={waypoint.id}
                    className={`p-3 rounded-lg border ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                            theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                          }`}>
                            {index + 1}
                          </span>
                          <span className="font-medium text-sm">{waypoint.name}</span>
                        </div>
                        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {waypoint.location.address}
                        </p>
                        {waypoint.estimatedTravelTime && (
                          <div className="flex items-center mt-1 text-xs text-blue-500">
                            <Clock className="w-3 h-3 mr-1" />
                            {waypoint.estimatedTravelTime}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => moveWaypointUp(index)}
                          disabled={index === 0}
                          className={`p-1 rounded text-xs ${
                            index === 0
                              ? 'text-gray-400 cursor-not-allowed'
                              : theme === 'dark'
                              ? 'text-gray-300 hover:text-white hover:bg-slate-600'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                          }`}
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => moveWaypointDown(index)}
                          disabled={index === waypoints.length - 1}
                          className={`p-1 rounded text-xs ${
                            index === waypoints.length - 1
                              ? 'text-gray-400 cursor-not-allowed'
                              : theme === 'dark'
                              ? 'text-gray-300 hover:text-white hover:bg-slate-600'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                          }`}
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => removeWaypoint(waypoint.id)}
                          className={`p-1 rounded text-xs ${
                            theme === 'dark'
                              ? 'text-red-400 hover:text-red-300 hover:bg-red-900/20'
                              : 'text-red-600 hover:text-red-700 hover:bg-red-100'
                          }`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Route Summary */}
            {waypoints.length >= 2 && (
              <div className={`mt-4 p-3 rounded-lg border-t ${
                theme === 'dark' ? 'border-slate-600' : 'border-gray-200'
              }`}>
                <h4 className="font-medium text-sm mb-2 flex items-center justify-between">
                  <div className="flex items-center">
                    <Navigation className="w-4 h-4 mr-1" />
                    Route Summary
                    {isCalculatingRoute && (
                      <span className="ml-2 text-xs text-blue-500">Calculating...</span>
                    )}
                  </div>
                  <button
                    onClick={calculateRoute}
                    disabled={isCalculatingRoute}
                    className={`text-xs px-2 py-1 rounded ${
                      theme === 'dark' 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-600' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-400'
                    } transition-colors`}
                  >
                    {isCalculatingRoute ? '...' : 'Refresh'}
                  </button>
                </h4>
                <div className="space-y-1 text-xs">
                  <div>Waypoints: {waypoints.length} stops</div>
                  {routeInfo ? (
                    <>
                      <div className="flex items-center">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                        Distance: {RouteService.formatDistance(routeInfo.totalDistance)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Duration: {RouteService.formatDuration(routeInfo.totalDuration)}
                      </div>
                      <div className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        ✓ Route calculated
                      </div>
                    </>
                  ) : (
                    <div className={`text-xs ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
                      Click on waypoints to calculate route
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-2">
          <LeafletMapComponent
            theme={theme}
            height="500px"
            markers={markers}
            showRoutes={waypoints.length >= 2}
            waypoints={routeWaypoints}
            onLocationSelect={isAddingWaypoint ? handleLocationSelect : undefined}
            enableLocationSearch={isAddingWaypoint}
            center={waypoints.length > 0 ? {
              lat: waypoints[0].location.latitude!,
              lng: waypoints[0].location.longitude!
            } : undefined}
          />

          {/* Add Waypoint Modal */}
          {isAddingWaypoint && (
            <div className={`mt-4 p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-slate-800 border-slate-600'
                : 'bg-blue-50 border-blue-200'
            }`}>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Add New Location</h4>
                <button
                  onClick={() => {
                    setIsAddingWaypoint(false);
                    setSelectedLocation(null);
                  }}
                  className={`text-gray-400 hover:text-gray-600`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Search for a location or click on the map to select a point.
              </p>
              {selectedLocation && (
                <div className="space-y-3">
                  <div className={`p-2 rounded border ${
                    theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-200'
                  }`}>
                    <p className="text-sm font-medium">Selected:</p>
                    <p className="text-xs text-gray-500">{selectedLocation.address}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={addWaypoint}
                      className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
                    >
                      Add to Route
                    </button>
                    <button
                      onClick={() => setSelectedLocation(null)}
                      className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                        theme === 'dark'
                          ? 'bg-slate-600 hover:bg-slate-500 text-gray-300'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutePlanner;