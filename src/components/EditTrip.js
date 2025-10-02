import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';

const EditTrip = ({ trip, setCurrentView, trips, setTrips, theme }) => {
  const [editedTrip, setEditedTrip] = useState(trip);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  useEffect(() => {
    setEditedTrip(trip);
  }, [trip]);

  const handleUpdateTrip = () => {
    if (editedTrip.name && editedTrip.destinations && editedTrip.startDate && editedTrip.endDate) {
      const updatedTrip = {
        ...editedTrip,
        destinations: typeof editedTrip.destinations === 'string' 
          ? editedTrip.destinations.split(',').map(d => d.trim()).filter(d => d)
          : editedTrip.destinations
      };
      const updatedTrips = trips.map(t => 
        t.id === updatedTrip.id ? updatedTrip : t
      );
      setTrips(updatedTrips);
      setCurrentView('trips');
    }
  };

  const handleDeleteTrip = () => {
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    const updatedTrips = trips.filter(t => t.id !== trip.id);
    setTrips(updatedTrips);
    setCurrentView('trips');
  };

  return (
    <div className={`min-h-screen py-12 px-6 ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-black'}`}>
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setCurrentView('trips')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-slate-700 text-white hover:bg-slate-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            ← Back to Trips
          </button>
          <button
            onClick={handleDeleteTrip}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-300"
          >
            Delete Trip
          </button>
        </div>

        <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-lg p-8`}>
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Edit Trip
          </h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Update your trip details
          </p>

          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Trip Name
              </label>
              <input
                type="text"
                value={editedTrip.name}
                onChange={(e) => setEditedTrip({...editedTrip, name: e.target.value})}
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Destinations
              </label>
              <div className="relative">
                <MapPin className={`absolute left-3 top-3 w-5 h-5 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  value={Array.isArray(editedTrip.destinations) 
                    ? editedTrip.destinations.join(', ')
                    : editedTrip.destinations}
                  onChange={(e) => setEditedTrip({...editedTrip, destinations: e.target.value})}
                  className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className={`absolute left-3 top-3 w-5 h-5 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                  }`} />
                  <input
                    type="date"
                    value={editedTrip.startDate}
                    onChange={(e) => setEditedTrip({...editedTrip, startDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  End Date
                </label>
                <div className="relative">
                  <Calendar className={`absolute left-3 top-3 w-5 h-5 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                  }`} />
                  <input
                    type="date"
                    value={editedTrip.endDate}
                    onChange={(e) => setEditedTrip({...editedTrip, endDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Transportation
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {transportationOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => setEditedTrip({...editedTrip, transportation: option.value})}
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                      editedTrip.transportation === option.value
                        ? theme === 'dark'
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-500 text-white'
                        : theme === 'dark'
                          ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <option.icon className="w-5 h-5" />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={handleUpdateTrip}
                className={`w-full py-3 rounded-lg font-medium transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Update Trip
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-lg p-6 max-w-md w-full`}>
            <h3 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Delete Trip
            </h3>
            <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
              Are you sure you want to delete this trip? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setShowConfirmation(false)}
                className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-300"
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