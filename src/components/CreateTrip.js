import React, { useState } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';

const CreateTrip = ({ setCurrentView, trips, setTrips, theme }) => {
  const [newTrip, setNewTrip] = useState({
    name: '',
    destinations: '',
    startDate: '',
    endDate: '',
    transportation: 'plane'
  });

  // Function to create a quick sample trip
  const createSampleTrip = () => {
    const sampleTrip = {
      id: Date.now(),
      name: "Quick Weekend in Paris",
      destinations: ["Paris"],
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week from now
      endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 9 days from now
      transportation: "plane",
      schedule: [
        {
          activities: [
            { time: "09:00", description: "Arrive at Charles de Gaulle Airport" },
            { time: "11:00", description: "Check-in at hotel" },
            { time: "13:00", description: "Lunch at Le Marais" },
            { time: "15:00", description: "Eiffel Tower visit" },
            { time: "20:00", description: "Seine River dinner cruise" }
          ]
        },
        {
          activities: [
            { time: "08:30", description: "Louvre Museum" },
            { time: "13:00", description: "Lunch at Angelina" },
            { time: "15:00", description: "Shopping on Champs-Élysées" },
            { time: "19:00", description: "Dinner at Le Jules Verne" }
          ]
        }
      ],
      accommodation: [
        {
          name: "Le Meurice",
          address: "228 Rue de Rivoli, 75001 Paris",
          checkIn: "15:00",
          checkOut: "12:00"
        }
      ]
    };
    setTrips([...trips, sampleTrip]);
    setCurrentView('trips');
  };

  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  // add backend call 
 const handleCreateTrip = async () => {
  if (newTrip.name && newTrip.destinations && newTrip.startDate && newTrip.endDate) {
    try {
      const response = await fetch("http://localhost:8080/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: 1,
          tripName: newTrip.name,         
          startDate: newTrip.startDate,
          endDate: newTrip.endDate,
          destination: newTrip.destinations,
          description: "",
          createdDate: new Date().toISOString(),
          active: true                      
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend error:", errorData);
        throw new Error(errorData.message || "Failed to create trip");
      }

      const savedTrip = await response.json();

      // Update local state with the new trip
      setTrips([...trips, savedTrip]);

      // Form resetting
      setNewTrip({
        name: "",
        destinations: "",
        startDate: "",
        endDate: "",
        transportation: "plane",
      });

      setCurrentView("trips");
    } catch (err) {
      console.error("Error creating trip:", err);
      alert("Error while saving trip to backend: " + err.message);
    }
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
        <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-lg p-8`}>
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Create a New Trip
          </h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Fill in the details for your upcoming adventure!</p>
          
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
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
                  value={newTrip.destinations}
                  onChange={(e) => setNewTrip({...newTrip, destinations: e.target.value})}
                  placeholder="Add your destinations (comma separated)"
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
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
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