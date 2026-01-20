
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';
import { useTrips } from '../../hooks/useTrip';
import { View, Trip, UpdateTripDto, Transportation, toTransportation } from "../../types";
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

interface EditTripProps {
  theme: 'dark' | 'light';
  setCurrentView?: (view: View) => void;
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  fetchTrips?: () => Promise<void>;
  trip?: Trip; // Optional prop for backward compatibility
}

const EditTrip: React.FC<EditTripProps> = ({ setCurrentView, theme, trips, setTrips, fetchTrips, trip: propTrip }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { editTrip, removeTrip } = useTrips(user?.userId);
  const [trip, setTrip] = useState<Trip | null>(propTrip || null);
  const [editedTrip, setEditedTrip] = useState<UpdateTripDto>({
    tripId: 0,
    userId: 0,
    tripName: '',
    startDate: '',
    endDate: '',
    destination: '',
    description: '',
    transportation: 'plane'
  });
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Find trip by ID from the trips list or use prop
  useEffect(() => {
    if (propTrip) {
      // If trip is passed as prop, use it directly
      setTrip(propTrip);
      setEditedTrip({
        tripId: propTrip.tripId,
        userId: propTrip.userId,
        tripName: propTrip.tripName,
        startDate: propTrip.startDate,
        endDate: propTrip.endDate,
        destination: propTrip.destination,
        description: propTrip.description || '',
        transportation: toTransportation(propTrip.transportation)
      });
    } else if (id && trips.length > 0) {
      // Route-based: find trip by ID from the trips list
      const foundTrip = trips.find(t => t.tripId.toString() === id);
      if (foundTrip) {
        setTrip(foundTrip);
        setEditedTrip({
          tripId: foundTrip.tripId,
          userId: foundTrip.userId,
          tripName: foundTrip.tripName,
          startDate: foundTrip.startDate,
          endDate: foundTrip.endDate,
          destination: foundTrip.destination,
          description: foundTrip.description || '',
          transportation: toTransportation(foundTrip.transportation)
        });
      }
    }
  }, [id, trips, propTrip]);

  const transportationOptions: Array<{ value: Transportation; label: string; icon: any }> = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  const handleUpdateTrip = async () => {
    if (!editedTrip.tripName || !editedTrip.destination || !editedTrip.startDate || !editedTrip.endDate || !trip) return;

    try {
      console.log('Updating trip with data:', editedTrip);
      const updatedTrip = await editTrip(trip.tripId, editedTrip);
      console.log('Trip updated successfully:', updatedTrip);
      
            // Force refresh of trips data before navigating back
      if (fetchTrips) {
        await fetchTrips();
      }
      navigate(`/trips`);
    } catch (error) {
      console.error('Failed to update trip:', error);
    }
  };

  const handleDeleteTrip = () => setShowConfirmation(true);

  const confirmDelete = async () => {
    if (!trip) return;
    try {
      await removeTrip(trip.tripId);
      if (fetchTrips) {
        await fetchTrips();
      }
      setShowConfirmation(false);
      navigate(`/trips`);
    } catch (error) {
      console.error('Failed to delete trip:', error);
    }
  };

  // Show loading if trip is not found yet
  if (!trip) {
    return (
      <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
        <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
          <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Loading trip...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <DeleteConfirmationModal
        isOpen={showConfirmation}
        title="Delete Trip"
        message={`Are you sure you want to delete "${trip?.tripName}"? This will also delete all associated expenses, activities, and budgets.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setShowConfirmation(false)}
      />
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Edit Trip</h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Update your trip details</p>

          <div className="space-y-6">
            {/* Trip Name */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Trip Name</label>
              <input
                type="text"
                value={editedTrip.tripName}
                onChange={e => setEditedTrip({...editedTrip, tripName: e.target.value})}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              />
            </div>

            {/* Destination */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Destination</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={editedTrip.destination}
                  onChange={e => setEditedTrip({...editedTrip, destination: e.target.value})}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={editedTrip.startDate}
                    onChange={e => setEditedTrip({...editedTrip, startDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={editedTrip.endDate}
                    onChange={e => setEditedTrip({...editedTrip, endDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
              <textarea
                value={editedTrip.description}
                onChange={e => setEditedTrip({...editedTrip, description: e.target.value})}
                rows={4}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  theme === 'dark' 
                    ? 'bg-slate-700 border-slate-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>

            {/* Transportation */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Transportation</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {transportationOptions.map(option => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setEditedTrip({...editedTrip, transportation: option.value})}
                      className={`p-4 border rounded-lg transition-all duration-300 flex flex-col items-center gap-2 ${
                        editedTrip.transportation === option.value 
                          ? theme === 'dark'
                            ? 'border-yellow-500 bg-yellow-900/50 text-yellow-400'
                            : 'border-yellow-500 bg-yellow-50 text-yellow-700'
                          : theme === 'dark'
                            ? 'border-slate-600 text-gray-400 hover:border-slate-500'
                            : 'border-gray-300 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="text-sm font-medium">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => navigate(`/trips`)}
                className={`px-6 py-3 border rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'border-slate-600 text-white hover:bg-slate-700' 
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateTrip}
                className={`px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900' 
                    : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
                }`}
              >
                Save Changes
              </button>
              <button
                onClick={handleDeleteTrip}
                className={`px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'bg-red-600 text-white hover:bg-red-700' 
                    : 'bg-red-500 text-white hover:bg-red-600'
                }`}
              >
                Delete Trip
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className={`max-w-md w-full p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Delete Trip
            </h3>
            <p className={theme === 'dark' ? 'text-gray-300 mb-6' : 'text-gray-600 mb-6'}>
              Are you sure you want to delete this trip? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditTrip;