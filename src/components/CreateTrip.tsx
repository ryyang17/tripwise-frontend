import React, { useState } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';
import { useTrips } from "../hooks/useTrip";
import { View, Trip } from "../types";

interface CreateTripProps {
  theme: 'dark' | 'light';
  setCurrentView: (view: View) => void;
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
}

type Transportation = "plane" | "car" | "bus" | "train";

const CreateTrip: React.FC<CreateTripProps> = ({ setCurrentView, theme }) => {
  const { addTrip } = useTrips(1);

  const [newTrip, setNewTrip] = useState<{
    tripName: string;
    destination: string;
    startDate: string;
    endDate: string;
    transportation: Transportation;
    description: string;
  }>({
    tripName: '',
    destination: '',
    startDate: '',
    endDate: '',
    transportation: 'plane',
    description: ''
  });

  const transportationOptions: { value: Transportation; label: string; icon: any }[] = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  const handleCreateTrip = async () => {
    if (!newTrip.tripName || !newTrip.destination || !newTrip.startDate || !newTrip.endDate) return;

    const tripToAdd = {
      userId: 1,
      tripId: 0,
      tripName: newTrip.tripName,
      destination: newTrip.destination,
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
      transportation: newTrip.transportation,
      description: newTrip.description,
      createdDate: new Date().toISOString(),
      isActive: true
    };

    await addTrip(tripToAdd);
    setNewTrip({
      tripName: '',
      destination: '',
      startDate: '',
      endDate: '',
      transportation: 'plane',
      description: ''
    });
    setCurrentView('dashboard');
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Create a New Trip</h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Fill in the details for your upcoming adventure!</p>

          <div className="space-y-6">
            {/* Trip Name */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Trip Name</label>
              <input
                type="text"
                value={newTrip.tripName}
                onChange={e => setNewTrip({...newTrip, tripName: e.target.value})}
                placeholder="Enter your trip name"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
              />
            </div>

            {/* Destination */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Destination</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={newTrip.destination}
                  onChange={e => setNewTrip({...newTrip, destination: e.target.value})}
                  placeholder="Enter destination"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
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
                    value={newTrip.startDate}
                    onChange={e => setNewTrip({...newTrip, startDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={newTrip.endDate}
                    onChange={e => setNewTrip({...newTrip, endDate: e.target.value})}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
              <textarea
                value={newTrip.description}
                onChange={e => setNewTrip({...newTrip, description: e.target.value})}
                placeholder="Enter trip description"
                rows={4}
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  theme === 'dark' 
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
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
                      onClick={() => setNewTrip({...newTrip, transportation: option.value})}
                      className={`p-4 border rounded-lg transition-all duration-300 flex flex-col items-center gap-2 ${
                        newTrip.transportation === option.value 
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
                onClick={() => setCurrentView('dashboard')}
                className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'border-slate-600 text-white bg-slate-700 hover:bg-slate-600' 
                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTrip}
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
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