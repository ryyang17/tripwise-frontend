import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Map, 
  MapPin, 
  Navigation, 
  Route as RouteIcon, 
  Clock, 
  Calendar,
  Plus,
  Trash2,
  Eye,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTrips } from '../../hooks/useTrip';
import { useMap } from '../../hooks/useMap';
import RoutePlanner from './RoutePlanner';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';
import '../LoggedPages.css';

interface RouteOverviewProps {
  theme: 'dark' | 'light';
  userId: number;
}

interface TripRoute {
  tripId: number;
  tripName: string;
  destination: string;
  startDate: string;
  endDate: string;
  maps: Array<{
    mapId: number;
    mapName: string;
    waypoints: Array<{
      id: string;
      name: string;
      lat: number;
      lng: number;
      order: number;
    }>;
    distance?: string;
    duration?: string;
    createdAt: string;
  }>;
}

const RouteOverview: React.FC<RouteOverviewProps> = ({ theme, userId }) => {
  const navigate = useNavigate();
  useAuth();
  const { trips, fetchTrips } = useTrips(userId);
  const { maps, deleteMap, loadMapsByTrip } = useMap();
  const [tripsWithRoutes, setTripsWithRoutes] = useState<TripRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRoutePlanner, setShowRoutePlanner] = useState<number | null>(null);
  // Removed unused selectedMapId state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    mapId?: number;
    mapName?: string;
    tripId?: number;
  }>({ isOpen: false });

  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
    : 'bg-gradient-to-br from-white via-gray-100 to-white text-black';

  const themeClasses = {
    container: theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-gray-900',
    card: theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-gray-900',
    border: theme === 'dark' ? 'border-slate-700' : 'border-gray-200',
    button: theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
  };

  // Load all trips and their maps
  useEffect(() => {
    let mounted = true;

    const loadAllData = async () => {
      if (!mounted) return;
      
      setLoading(true);
      setError(null);

      try {
        // Fetch trips first
        await fetchTrips();
        // Don't set loading to false here - let the second effect handle it
      } catch (err) {
        if (mounted) {
          console.error('Error fetching trips:', err);
          setError('Failed to load trips. Please check if you have any trips created.');
          setLoading(false);
          setTripsWithRoutes([]);
        }
      }
    };

    loadAllData();

    return () => {
      mounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount

  // Process trips with their maps
  useEffect(() => {
    let mounted = true;

    const processTripsWithRoutes = async () => {
      // If no trips, set empty state and stop loading
      if (!trips || trips.length === 0) {
        if (mounted) {
          setTripsWithRoutes([]);
          setLoading(false);
        }
        return;
      }

      // Don't set loading here, use existing state from first effect
      setError(null);

      try {
        // Load maps for all trips and process them
        const tripsWithMapsData: TripRoute[] = [];

        for (const trip of trips) {
          try {
            // Load maps for this specific trip
            await loadMapsByTrip(trip.tripId);
            
            // Filter maps for this trip from the maps state
            const tripMaps = maps.filter(m => m.tripId === trip.tripId);

            tripsWithMapsData.push({
              tripId: trip.tripId,
              tripName: trip.tripName || trip.destination || 'Unnamed Trip',
              destination: trip.destination || 'Unknown Destination',
              startDate: trip.startDate,
              endDate: trip.endDate,
              maps: tripMaps.map(m => {
                // Parse waypoints from the map
                let parsedWaypoints = [];
                try {
                  if (typeof m.waypoints === 'string') {
                    parsedWaypoints = JSON.parse(m.waypoints);
                  } else if (Array.isArray(m.waypoints)) {
                    parsedWaypoints = m.waypoints;
                  } else if (m.rawPayload) {
                    const mapState = JSON.parse(m.rawPayload);
                    parsedWaypoints = mapState.waypoints || [];
                  }
                } catch (e) {
                  console.error('Error parsing waypoints:', e);
                }

                return {
                  mapId: m.id,
                  mapName: m.location || `Route ${m.id}`,
                  waypoints: Array.isArray(parsedWaypoints) ? parsedWaypoints : [],
                  distance: m.distance,
                  duration: m.duration,
                  createdAt: m.createdAt
                };
              })
            });
          } catch (error) {
            console.error(`Error loading maps for trip ${trip.tripId}:`, error);
            // Add trip without maps
            tripsWithMapsData.push({
              tripId: trip.tripId,
              tripName: trip.tripName || trip.destination || 'Unnamed Trip',
              destination: trip.destination || 'Unknown Destination',
              startDate: trip.startDate,
              endDate: trip.endDate,
              maps: []
            });
          }
        }

        if (mounted) {
          setTripsWithRoutes(tripsWithMapsData);
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          console.error('Error processing trips:', err);
          setError('Failed to process route data');
          setLoading(false);
        }
      }
    };

    // Only process if we have trips
    if (trips && trips.length > 0) {
      processTripsWithRoutes();
    }

    return () => {
      mounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trips]); // Only depend on trips, not maps or loadMapsByTrip


  const handleViewMap = (tripId: number, mapId: number) => {
    // setSelectedMapId(mapId); // Removed as selectedMapId is unused
    setShowRoutePlanner(tripId);
  };

  const handleDeleteMap = (mapId: number, mapName: string, tripId: number) => {
    setDeleteModal({
      isOpen: true,
      mapId,
      mapName,
      tripId
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.mapId) return;

    try {
      await deleteMap(deleteModal.mapId);
      
      // Refresh maps for this trip
      if (deleteModal.tripId) {
        await loadMapsByTrip(deleteModal.tripId);
      }
      
      setDeleteModal({ isOpen: false });
    } catch (error) {
      console.error('Failed to delete map:', error);
      alert('Failed to delete map. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-lg">Loading routes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${themeClasses.container} min-h-screen py-8 px-4`}>
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Delete Route"
        message={`Are you sure you want to delete "${deleteModal.mapName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false })}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary btn-primary--outline"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              background: 'transparent',
              color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
              borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0',
              marginBottom: '16px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
              e.currentTarget.style.borderColor = '#faa935';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
            }}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                <Navigation className="w-8 h-8" />
                Route Planning
              </h1>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Plan and manage routes for your trips using external mapping API
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className={`mb-6 p-4 rounded-lg border ${
            theme === 'dark' 
              ? 'bg-red-900/20 border-red-800 text-red-300' 
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Trips List */}
        {tripsWithRoutes.length === 0 ? (
          <div className={`${themeClasses.card} border ${themeClasses.border} rounded-lg p-12 text-center`}>
            <Navigation className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className="text-xl font-semibold mb-2">No trips found</h3>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Create your first trip to start planning routes
            </p>
            <button
              onClick={() => navigate('/trips/create')}
              className={`${themeClasses.button} text-white px-6 py-3 rounded-lg font-medium transition-colors`}
            >
              Create Your First Trip
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {tripsWithRoutes.map((trip) => (
              <div
                key={trip.tripId}
                className={`${themeClasses.card} border ${themeClasses.border} rounded-lg p-6`}
              >
                {/* Trip Header */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                      <Map className="w-6 h-6" style={{ color: 'var(--secondary-color)' }} />
                      {trip.tripName}
                    </h2>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{trip.destination}</span>
                      </div>
                      {trip.startDate && trip.endDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowRoutePlanner(trip.tripId);
                    }}
                    className={
                      'flex items-center gap-2 px-4 py-2 rounded-lg font-medium border-2 btn-primary--filled transition-colors'
                    }
                    style={{
                      background: 'var(--secondary-color, #fbbf24)',
                      color: '#fff',
                      borderColor: 'var(--secondary-color, #fbbf24)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Plan Route
                  </button>
                </div>

                {/* Saved Routes */}
                {trip.maps.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-lg font-semibold mb-3">Saved Routes ({trip.maps.length})</h3>
                    <div className="space-y-4">
                      {trip.maps.map((map) => (
                        <div
                          key={map.mapId}
                          className={`p-5 rounded-lg border ${themeClasses.border} ${
                            theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                                <RouteIcon className="w-5 h-5" style={{ color: 'var(--secondary-color)' }} />
                                {map.mapName}
                              </h4>
                              <div className="flex flex-wrap gap-4 text-sm mb-3">
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" style={{ color: 'var(--secondary-color)' }} />
                                  <span className="font-medium">{map.waypoints.length} waypoints</span>
                                </div>
                                {map.distance && (
                                  <div className="flex items-center gap-1">
                                    <Navigation className="w-4 h-4" />
                                    <span>{(parseFloat(map.distance) / 1000).toFixed(1)} km</span>
                                  </div>
                                )}
                                {map.duration && (
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    <span>{Math.round(parseFloat(map.duration) / 60)} min</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span className="text-xs">{formatDate(map.createdAt)}</span>
                                </div>
                              </div>

                              {/* Waypoint Details */}
                              {map.waypoints.length > 0 && (
                                <div className={`mt-3 p-3 rounded-md ${
                                  theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                                }`}>
                                  <p className="text-xs font-semibold mb-2 uppercase tracking-wide opacity-70">
                                    Route Stops:
                                  </p>
                                  <div className="space-y-1">
                                    {map.waypoints
                                      .sort((a, b) => a.order - b.order)
                                      .map((waypoint, idx) => (
                                        <div 
                                          key={waypoint.id} 
                                          className="flex items-start gap-2 text-sm"
                                        >
                                          <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                            theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
                                          }`}>
                                            {idx + 1}
                                          </span>
                                          <div className="flex-1">
                                            <p className="font-medium">{waypoint.name}</p>
                                            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                              {waypoint.lat.toFixed(4)}, {waypoint.lng.toFixed(4)}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => handleViewMap(trip.tripId, map.mapId)}
                                className={`p-2 rounded-lg transition-colors ${
                                  theme === 'dark' 
                                    ? 'hover:bg-slate-600 text-blue-400 hover:text-blue-300' 
                                    : 'hover:bg-blue-100 text-blue-600 hover:text-blue-700'
                                }`}
                                title="View on Map"
                              >
                                <Eye className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteMap(map.mapId, map.mapName, trip.tripId)}
                                className={`p-2 rounded-lg transition-colors ${
                                  theme === 'dark' 
                                    ? 'hover:bg-red-900/20 text-red-400 hover:text-red-300' 
                                    : 'hover:bg-red-50 text-red-600 hover:text-red-700'
                                }`}
                                title="Delete Route"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {trip.maps.length === 0 && (
                  <div className={`mt-4 p-4 rounded-lg border ${themeClasses.border} text-center ${
                    theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
                  }`}>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      No routes planned yet. Click "Plan Route" to get started.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Route Planner Modal */}
        {showRoutePlanner !== null && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '20px'
            }}
            onClick={() => setShowRoutePlanner(null)}
          >
            <div
              style={{
                backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                borderRadius: '12px',
                maxWidth: '1200px',
                width: '100%',
                maxHeight: '90vh',
                overflow: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  padding: '20px',
                  borderBottom: theme === 'dark' ? '1px solid #334155' : '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0 }}>
                  Plan Route
                </h3>
                <button
                  onClick={() => {
                    setShowRoutePlanner(null);
                    // setSelectedMapId(null); // Removed as selectedMapId is unused
                  }}
                  style={{
                    padding: '8px',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: theme === 'dark' ? '#94a3b8' : '#6e7074'
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: '24px' }}>
                {tripsWithRoutes
                  .filter(t => t.tripId === showRoutePlanner)
                  .map(trip => (
                    <RoutePlanner
                      key={trip.tripId}
                      theme={theme}
                      tripId={trip.tripId}
                      tripDestination={trip.destination}
                    />
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteOverview;
