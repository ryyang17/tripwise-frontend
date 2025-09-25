import React from 'react';
import { MapPin, Calendar, Plane, Car, Bus, Train } from 'lucide-react';

const TripsList = ({ setCurrentView, trips }) => {
  const transportationOptions = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];


  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">My Trips</h2>
          <button
            onClick={() => setCurrentView('create')}
            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors"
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
                <div key={trip.id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">{trip.name}</h3>
                    <TransportIcon className="w-6 h-6 text-gray-500" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{trip.destinations.join(', ')}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 capitalize">
                        Via {trip.transportation}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        new Date(trip.startDate) > new Date() 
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