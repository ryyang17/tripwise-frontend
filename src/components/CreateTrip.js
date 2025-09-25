import React, { useState } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';

const CreateTrip = ({ setCurrentView, trips, setTrips }) => {
  const [newTrip, setNewTrip] = useState({
    name: '',
    destinations: '',
    startDate: '',
    endDate: '',
    transportation: 'plane'
  });

  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  const handleCreateTrip = () => {
    if (newTrip.name && newTrip.destinations && newTrip.startDate && newTrip.endDate) {
      const trip = {
        id: Date.now(),
        ...newTrip,
        destinations: newTrip.destinations.split(',').map(d => d.trim()).filter(d => d)
      };
      setTrips([...trips, trip]);
      setNewTrip({
        name: '',
        destinations: '',
        startDate: '',
        endDate: '',
        transportation: 'plane'
      });
      setCurrentView('trips');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Create a New Trip</h2>
          <p className="text-gray-600 mb-8">Fill in the details for your upcoming adventure!</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trip Name
              </label>
              <input
                type="text"
                value={newTrip.name}
                onChange={(e) => setNewTrip({...newTrip, name: e.target.value})}
                placeholder="Enter your trip name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destinations
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={newTrip.destinations}
                  onChange={(e) => setNewTrip({...newTrip, destinations: e.target.value})}
                  placeholder="Add your destinations (comma separated)"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={newTrip.startDate}
                    onChange={(e) => setNewTrip({...newTrip, startDate: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={newTrip.endDate}
                    onChange={(e) => setNewTrip({...newTrip, endDate: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Transportation
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {transportationOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setNewTrip({...newTrip, transportation: option.value})}
                      className={`p-4 border rounded-lg transition-all duration-300 flex flex-col items-center gap-2 ${
                        newTrip.transportation === option.value
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <IconComponent className="w-6 h-6" />
                      <span className="text-sm font-medium">{option.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-gray-500 mt-2">Select your mode of transport</p>
            </div>
            
            <div className="flex gap-4 pt-6">
              <button
                onClick={() => setCurrentView('dashboard')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTrip}
                className="flex-1 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors"
              >
                Create Trip
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTrip;