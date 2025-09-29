import React from 'react';
import { MapPin, Calendar, Plane, Car, Bus, Train, Euro } from 'lucide-react';
import Itinerary from './Itinerary';

const TripsList = ({ setCurrentView, trips, theme, setSelectedTrip, selectedTrip, budgets }) => {
  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];


  const bgClass = theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-black';

  // Mock schedule data generator for example purposes
  const generateMockSchedule = (startDate, days) => {
    return Array.from({ length: days }, (_, index) => ({
      activities: [
        { time: '09:00', description: 'Breakfast at hotel' },
        { time: '10:30', description: 'Local sightseeing' },
        { time: '13:00', description: 'Lunch at local restaurant' },
        { time: '15:00', description: 'Cultural activities' },
        { time: '19:00', description: 'Dinner' }
      ]
    }));
  };

  const enrichTripWithDetails = (trip) => ({
    ...trip,
    schedule: generateMockSchedule(trip.startDate, 
      Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24))),
    accommodation: [
      {
        name: 'Sample Hotel',
        address: '123 Example Street',
        checkIn: '15:00',
        checkOut: '11:00'
      }
    ]
  });

  if (selectedTrip) {
    return (
      <div className={`min-h-screen py-12 px-6 ${bgClass}`}>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedTrip(null)}
            className={`mb-6 px-4 py-2 rounded-lg transition-colors ${
              theme === 'dark' 
                ? 'bg-slate-700 text-white hover:bg-slate-600' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            ← Back to Trips
          </button>
          <Itinerary trip={enrichTripWithDetails(selectedTrip)} theme={theme} />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-12 px-6 ${bgClass}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>My Trips</h2>
          <button
            onClick={() => setCurrentView('create')}
            className={`px-6 py-3 rounded-lg transition-colors ${
              theme === 'dark' 
                ? 'bg-slate-700 text-white hover:bg-slate-600' 
                : 'bg-black text-white hover:bg-gray-900'
            }`}
          >
            Create New Trip
          </button>
        </div>
        
        {trips.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start planning your first adventure!</p>
            <button
              onClick={() => setCurrentView('create')}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors"
            >
              Create Your First Trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => {
              const TransportIcon = transportationOptions.find(t => t.value === trip.transportation)?.icon || Plane;
              return (
                <div 
                  key={trip.id} 
                  className={`${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                  } rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow relative`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className={`text-xl font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>{trip.name}</h3>
                    <TransportIcon className={`w-6 h-6 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
                    }`} />
                  </div>
                  
                  <div className="space-y-3">
                    <div className={`flex items-center gap-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{trip.destinations.join(', ')}</span>
                    </div>
                    
                    <div className={`flex items-center gap-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className={`mt-4 pt-4 border-t ${
                    theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                  }`}>
                      <div className="flex flex-col gap-2 mb-4">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm capitalize ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Via {trip.transportation}
                          </span>
                          {budgets && (
                            <div className="flex items-center gap-2">
                              <Euro className={`w-4 h-4 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                              }`} />
                              <span className={`text-sm ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                              }`}>
                                {(() => {
                                  const budget = budgets.find(b => b.tripId === trip.id);
                                  if (!budget) return 'No budget set';
                                  const spent = budget.categories.reduce((sum, cat) => sum + cat.spent, 0);
                                  return `${budget.currency} ${spent}/${budget.totalBudget}`;
                                })()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => {
                              setSelectedTrip(trip);
                              setCurrentView('edit');
                            }}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              theme === 'dark'
                                ? 'bg-slate-700 text-blue-400 hover:bg-slate-600'
                                : 'bg-gray-100 text-blue-600 hover:bg-gray-200'
                            }`}
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTrip(trip);
                              setCurrentView('trips');
                            }}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              theme === 'dark'
                                ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            View
                          </button>
                        </div>
                      </div>
                    {/* Status Label */}
                    <div className="absolute bottom-4 right-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        theme === 'dark'
                          ? new Date(trip.startDate) > new Date()
                            ? 'bg-green-900 text-green-100'
                            : 'bg-gray-700 text-gray-100'
                          : new Date(trip.startDate) > new Date()
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}>
                        {new Date(trip.startDate) > new Date() ? 'Upcoming' : 'Past'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        <div className="mt-8 text-center">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-6 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripsList;