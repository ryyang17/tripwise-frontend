
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';
import { useTrips } from '../../hooks/useTrip';
import { View, Trip, UpdateTripDto } from "../../types";
import { useNavigate } from 'react-router-dom';

interface EditTripProps {
  trip: Trip;
  theme: 'dark' | 'light';
  setCurrentView: (view: View) => void;
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
}

const EditTrip: React.FC<EditTripProps> = ({ trip, setCurrentView, theme }) => {
  const navigate = useNavigate();
  const { editTrip, removeTrip } = useTrips(1);
  const [editedTrip, setEditedTrip] = useState<UpdateTripDto>({
    tripId: trip.tripId,
    userId: trip.userId,
    tripName: trip.tripName,
    startDate: trip.startDate,
    endDate: trip.endDate,
    destination: trip.destination,
    description: trip.description || '',
    transportation: trip.transportation as "plane" | "car" | "bus" | "train",
    isActive: trip.isActive
  });
  const [showConfirmation, setShowConfirmation] = useState(false);

  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  useEffect(() => {
    setEditedTrip({
      tripId: trip.tripId,
      userId: trip.userId,
      tripName: trip.tripName,
      startDate: trip.startDate,
      endDate: trip.endDate,
      destination: trip.destination,
      description: trip.description || '',
      transportation: trip.transportation,
      isActive: trip.isActive
    });
  }, [trip]);

  const handleUpdateTrip = async () => {
    if (!editedTrip.tripName || !editedTrip.destination || !editedTrip.startDate || !editedTrip.endDate) return;

    // Add missing fields to match Omit<Trip, "id">
    const editedTripWithRequiredFields = {
      ...editedTrip,
      createdDate: trip.createdDate,
      active: trip.isActive,
      transportation: editedTrip.transportation as "plane" | "car" | "bus" | "train"
    };

    await editTrip(trip.tripId, editedTripWithRequiredFields);
    navigate('/');
  };

  const handleDeleteTrip = () => setShowConfirmation(true);

  const confirmDelete = async () => {
    await removeTrip(trip.tripId);
    setShowConfirmation(false);
    navigate('/');
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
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
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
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
                  className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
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
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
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
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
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
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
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
                            ? 'border-blue-500 bg-blue-900/50 text-blue-400'
                            : 'border-blue-500 bg-blue-50 text-blue-700'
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
                onClick={() => navigate('/')}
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
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-blue-500 text-white hover:bg-blue-600'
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