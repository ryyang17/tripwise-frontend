import React, { useState } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';
import { useTrips, Trip } from "../hooks/useTrip";

interface CreateTripProps {
  setCurrentView: (view: string) => void;
  theme: 'dark' | 'light';
}

type Transportation = "plane" | "car" | "bus" | "train";

const CreateTrip: React.FC<CreateTripProps> = ({ setCurrentView, theme }) => {
  const { trips, addTrip } = useTrips(1); 

  const [newTrip, setNewTrip] = useState<{
    name: string;
    destinations: string;
    startDate: string;
    endDate: string;
    transportation: Transportation;
  }>({
    name: '',
    destinations: '',
    startDate: '',
    endDate: '',
    transportation: 'plane',
  });

  const createSampleTrip = () => {
    const sampleTrip: Omit<Trip, 'id'> & { userId: number } = {
      userId: 1,
      tripName: "Quick Weekend in Paris",
      destination: "Paris",
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      transportation: "plane",
      description: "",
      createdDate: new Date().toISOString(),
      active: true
    };
    addTrip(sampleTrip);
    setCurrentView('trips');
  };

  const transportationOptions: { value: Transportation; label: string; icon: any }[] = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  const handleCreateTrip = () => {
    if (newTrip.name && newTrip.destinations && newTrip.startDate && newTrip.endDate) {
      const tripToAdd: Omit<Trip, 'id'> & { userId: number } = {
        userId: 1, 
        tripName: newTrip.name,
        destination: newTrip.destinations,
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        transportation: newTrip.transportation,
        description: "",
        createdDate: new Date().toISOString(),
        active: true
      };

      addTrip(tripToAdd);

      setNewTrip({
        name: '',
        destinations: '',
        startDate: '',
        endDate: '',
        transportation: 'plane'
      });
      setCurrentView("trips");
    }
  };

  const bgClass = theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-black';

  return (
    <div className={`min-h-screen py-12 px-6 ${bgClass}`}>
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={createSampleTrip}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-slate-700 text-white hover:bg-slate-600'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            + Quick Sample Trip
          </button>
        </div>

        {/* Form */}
        <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-lg p-8`}>
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Create a New Trip
          </h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Fill in the details for your upcoming adventure!
          </p>

          <div className="mt-6">
            <h3 className="font-bold mb-2">Existing Trips</h3>
            {trips.map((trip) => (
              <div key={trip.id} className="mb-1">
                {trip.tripName} ({trip.startDate} - {trip.endDate})
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {/* Trip Name */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Trip Name
              </label>
              <input
                type="text"
                value={newTrip.name}
                onChange={(e) => setNewTrip({...newTrip, name: e.target.value})}
                placeholder="Enter your trip name"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>

            {/* Destinations */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Destinations
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={newTrip.destinations}
                  onChange={(e) => setNewTrip({...newTrip, destinations: e.target.value})}
                  placeholder="Add destinations (comma separated)"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={newTrip.startDate}
                    onChange={(e) => setNewTrip({...newTrip, startDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={newTrip.endDate}
                    onChange={(e) => setNewTrip({...newTrip, endDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Transportation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">Transportation</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {transportationOptions.map((option) => {
                  const Icon = option.icon;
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
                      <Icon className="w-6 h-6" />
                      <span className="text-sm font-medium">{option.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-gray-500 mt-2">Select your mode of transport</p>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'border-slate-600 text-white bg-slate-700 hover:bg-slate-600'
                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                Back to Dashboard
              </button>
              <button
                onClick={handleCreateTrip}
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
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
