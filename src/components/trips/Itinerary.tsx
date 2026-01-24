import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Plus, Edit2, Trash2, Map, List, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useItinerary } from '../../hooks/useItinerary';
import { useBudget } from '../../hooks/useBudget';
import { useNavigate } from 'react-router-dom';
import { Theme } from '../../types';
import RoutePlanner from '../maps/RoutePlanner';
import BookingManager from '../bookings/BookingManager';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

interface ItineraryProps {
  tripId: number;
  theme: Theme;
  startDate: string;
  endDate: string;
  tripDestination?: string;
  tripDestinationCoords?: { lat: number; lng: number };
}

const Itinerary: React.FC<ItineraryProps> = ({ 
  tripId, 
  theme, 
  tripDestination, 
  tripDestinationCoords 
}) => {
  const params = useParams();
  // Prioritize URL parameter over prop to ensure correct tripId
  const realTripId = params.id ? Number(params.id) : tripId;
  const navigate = useNavigate();
  useAuth();
  const { activities, removeActivity } = useItinerary(realTripId);
  const { budget, fetchBudget } = useBudget();
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'bookings'>('list');
  const [currency, setCurrency] = useState<string>('EUR');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; activityId?: number; activityName?: string }>({ isOpen: false });
  
  // Fetch budget for the trip to get the currency
  useEffect(() => {
    if (realTripId) {
      fetchBudget(realTripId);
    }
  }, [realTripId, fetchBudget]);

  // Update currency when budget is loaded
  useEffect(() => {
    if (budget?.currency) {
      setCurrency(budget.currency);
    }
  }, [budget]);
  
  const buttonClass = theme === 'dark' 
    ? 'bg-blue-600 text-white hover:bg-blue-700' 
    : 'bg-blue-500 text-white hover:bg-blue-600';

  const handleDeleteActivity = async (activityId: number) => {
    const activity = activities.find(a => a.activityId === activityId);
    setDeleteModal({
      isOpen: true,
      activityId,
      activityName: activity?.name || 'this activity'
    });
  };

  const confirmDeleteActivity = async () => {
    if (deleteModal.activityId) {
      try {
        await removeActivity(deleteModal.activityId);
        setDeleteModal({ isOpen: false });
      } catch (error) {
        console.error('Error deleting activity:', error);
      }
    }
  };

  // Group activities by date
  const groupedActivities = activities.reduce((acc, activity) => {
    const date = activity.date || 'No Date';
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(activity);
    return acc;
  }, {} as Record<string, typeof activities>);

  // Sort activities within each date by time
  Object.keys(groupedActivities).forEach(date => {
    groupedActivities[date].sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    });
  });

  // Sort dates
  const sortedDates = Object.keys(groupedActivities).sort((a, b) => {
    if (a === 'No Date') return 1;
    if (b === 'No Date') return -1;
    return new Date(a).getTime() - new Date(b).getTime();
  });

  // Prepare activities for route planner
  const activitiesForRoute = activities
    .filter(activity => activity.locationDetails?.latitude && activity.locationDetails?.longitude)
    .map(activity => ({
      id: activity.activityId?.toString() || `temp_${Date.now()}`,
      name: activity.name,
      location: activity.location,
      locationDetails: activity.locationDetails,
      time: activity.time || '00:00',
      date: activity.date
    }));

  const handleRouteUpdate = (waypoints: Array<{ lat: number; lng: number; name: string; id: string }>) => {
    // This could be used to update activity order or save route preferences
    // Future: Implement route saving functionality
  };

  return (
    <div className={`min-h-screen p-6 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Delete Activity"
        message={`Are you sure you want to delete "${deleteModal.activityName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDeleteActivity}
        onCancel={() => setDeleteModal({ isOpen: false })}
      />
      <div className={`max-w-6xl mx-auto p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-gray-900'}`}>
        {/* Header with view mode toggle */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/trips`)}
              className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              ← Back to Trips
            </button>
            <button
              onClick={() => navigate(`/itinerary/${realTripId}/create`)}
              data-testid="activity-create-nav-btn"
              className={`px-4 py-2 rounded-lg ${buttonClass}`}
            >
              <Plus size={20} />
              Add Activity
            </button>
          </div>
          
          {/* View Mode Toggle */}
          <div className={`flex rounded-lg border ${theme === 'dark' ? 'border-slate-600' : 'border-gray-300'} overflow-hidden`}>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                viewMode === 'list'
                  ? theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  : theme === 'dark' ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <List size={16} />
              Activities
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                viewMode === 'map'
                  ? theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  : theme === 'dark' ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Map size={16} />
              Map & Route
            </button>
            <button
              onClick={() => setViewMode('bookings')}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                viewMode === 'bookings'
                  ? theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  : theme === 'dark' ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <BookmarkCheck size={16} />
              Bookings
            </button>
          </div>
        </div>

        {/* Content based on view mode */}
        {viewMode === 'map' ? (
          <div className="space-y-6">
            {/* Route Planner */}
            <RoutePlanner
              theme={theme}
              tripId={realTripId}
              tripDestination={tripDestination}
              tripDestinationCoords={tripDestinationCoords}
              activities={activitiesForRoute}
              onRouteUpdate={handleRouteUpdate}
            />
          </div>
        ) : viewMode === 'bookings' ? (
          <BookingManager
            theme={theme}
            tripId={realTripId}
            tripDestination={tripDestination}
            tripStartDate={activities.find(a => a.date)?.date}
            tripEndDate={activities.reverse().find(a => a.date)?.date}
          />
        ) : (
          // List View - Grouped by Date
          <>
            {activities.length === 0 ? (
              <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                <p className="text-lg mb-2">No activities yet</p>
                <p className="text-sm">Click "Add Activity" to start planning your itinerary</p>
              </div>
            ) : (
              <div className="space-y-8">
                {sortedDates.map(date => (
                  <div key={date} className="space-y-4">
                    {/* Date Header */}
                    <div className={`sticky top-0 z-10 py-3 px-4 rounded-lg ${theme === 'dark' ? 'bg-slate-600' : 'bg-blue-100'}`}>
                      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-blue-900'}`}>
                        {date === 'No Date' ? 'Unscheduled Activities' : new Date(date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-blue-700'}`}>
                        {groupedActivities[date].length} {groupedActivities[date].length === 1 ? 'activity' : 'activities'}
                      </p>
                    </div>

                    {/* Activities for this date */}
                    <div className="space-y-4">
                      {groupedActivities[date].map((activity, index) => (
                        <div
                          key={activity.activityId || `temp-${index}-${activity.name}`}
                          className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'} hover:shadow-md transition-shadow`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold mb-2">{activity.name}</h4>
                              <div className="space-y-2">
                                {activity.time && (
                                  <div className="flex items-center gap-2">
                                    <Clock className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                                    <span className="text-sm">{activity.time}</span>
                                  </div>
                                )}
                                {activity.location && (
                                  <div className="flex items-center gap-2">
                                    <MapPin className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                                    <span className="text-sm">{activity.location}</span>
                                    {activity.locationDetails && (
                                      <span className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                                        📍
                                      </span>
                                    )}
                                  </div>
                                )}
                                {activity.estimatedCost > 0 && (
                                  <div className="flex items-center gap-2">
                                    <DollarSign className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                                    <span className="text-sm">{activity.estimatedCost.toFixed(2)} {currency}</span>
                                  </div>
                                )}
                                {activity.description && (
                                  <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                    {activity.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => navigate(`/itinerary/${realTripId}/edit/${activity.activityId}`)}
                                data-testid="activity-edit-btn"
                                className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-600' : 'hover:bg-gray-200'}`}
                              >
                                <Edit2 size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
                              </button>
                              <button
                                onClick={() => activity.activityId && handleDeleteActivity(activity.activityId)}
                                data-testid="activity-delete-btn"
                                className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-600' : 'hover:bg-gray-200'}`}
                              >
                                <Trash2 size={16} className={theme === 'dark' ? 'text-red-400' : 'text-red-500'} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Itinerary;