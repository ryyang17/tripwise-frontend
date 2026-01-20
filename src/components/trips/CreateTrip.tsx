import React, { useState } from 'react';
import { Calendar, MapPin, Plane, Car, Bus, Train } from 'lucide-react';
import { useTrips } from "../../hooks/useTrip";
import { useNavigate } from 'react-router-dom';
import { Trip, Transportation } from "../../types";
import BookingIntegration from "../bookings/BookingIntegration";
import { SavedBookingOption } from "../../types/booking";
import { useAuth } from '../../context/AuthContext';

interface CreateTripProps {
  theme: 'dark' | 'light';
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  fetchTrips?: () => Promise<void>;
}

const CreateTrip: React.FC<CreateTripProps> = ({ theme, fetchTrips }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  //note: get addTrip handler from custom hook
  const { addTrip } = useTrips(user?.userId);

  //note: local state for new trip form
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

  const [createdTrip, setCreatedTrip] = useState<Trip | null>(null);
  const [showBookingIntegration, setShowBookingIntegration] = useState(false);

  //note: transportation options for selection
  const transportationOptions: { value: Transportation; label: string; icon: any }[] = [
    { value: 'plane', label: 'Plane', icon: Plane },
    { value: 'car', label: 'Car', icon: Car },
    { value: 'bus', label: 'Bus', icon: Bus },
    { value: 'train', label: 'Train', icon: Train }
  ];

  //note: main handler for creating a trip
  const handleCreateTrip = async () => {
    if (!newTrip.tripName || !newTrip.destination || !newTrip.startDate || !newTrip.endDate) return;
    const tripToAdd = {
      tripName: newTrip.tripName,
      destination: newTrip.destination,
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
      transportation: newTrip.transportation,
      description: newTrip.description
      // isActive wordt automatisch berekend door backend op basis van endDate
    };
    
    try {
      const createdTripData = await addTrip(tripToAdd);
      setCreatedTrip(createdTripData);
      setShowBookingIntegration(true);
      
      // Refresh the trips list to show the new trip immediately
      if (fetchTrips) {
        await fetchTrips();
      }
    } catch (error) {
      console.error('Failed to create trip:', error);
    }
  };

  const handleBookingSaved = (booking: SavedBookingOption) => {
    console.log('Booking saved:', booking);
  };

  const handleFinishCreation = () => {
    setNewTrip({
      tripName: '',
      destination: '',
      startDate: '',
      endDate: '',
      transportation: 'plane',
      description: ''
    });
    setCreatedTrip(null);
    setShowBookingIntegration(false);
    navigate(`/dashboard`);
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      {!showBookingIntegration ? (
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
                //note: update tripName in state
                onChange={e => setNewTrip({ ...newTrip, tripName: e.target.value })}
                placeholder="Enter your trip name"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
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
                  //note: update destination in state
                  onChange={e => setNewTrip({ ...newTrip, destination: e.target.value })}
                  placeholder="Enter destination"
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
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
                    //note: update startDate in state
                    onChange={e => setNewTrip({ ...newTrip, startDate: e.target.value })}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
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
                    //note: update endDate in state
                    onChange={e => setNewTrip({ ...newTrip, endDate: e.target.value })}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
              <textarea
                value={newTrip.description}
                //note: update description in state
                onChange={e => setNewTrip({ ...newTrip, description: e.target.value })}
                placeholder="Enter trip description"
                rows={4}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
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
                      //note: update transportation in state
                      onClick={() => setNewTrip({ ...newTrip, transportation: option.value })}
                      className={`p-4 border rounded-lg transition-all duration-300 flex flex-col items-center gap-2 ${
                        newTrip.transportation === option.value 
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
                //note: cancel and go back to dashboard
                onClick={() => navigate(`/dashboard`)}
                className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'border-slate-600 text-white bg-slate-700 hover:bg-slate-600' 
                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                //note: submit form and create trip
                onClick={handleCreateTrip}
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900' 
                    : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
                }`}
              >
                Create Trip
              </button>
            </div>
          </div>
        </div>
      </div>
      ) : (
        <div className="max-w-6xl mx-auto space-y-6">
          <div className={`p-6 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Trip Created Successfully! 🎉
            </h2>
            <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Your trip "{createdTrip?.tripName}" has been created. Now you can search and save flight and hotel options for your trip.
            </p>
            <div className="flex gap-4">
              <button
                onClick={handleFinishCreation}
                className={`px-6 py-3 rounded-lg transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gray-600 text-white hover:bg-gray-700' 
                    : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}
              >
                Skip Booking Search
              </button>
            </div>
          </div>

          {createdTrip && (
            <BookingIntegration
              theme={theme}
              tripId={createdTrip.tripId}
              tripDestination={createdTrip.destination}
              tripStartDate={createdTrip.startDate}
              tripEndDate={createdTrip.endDate}
              onBookingSaved={handleBookingSaved}
            />
          )}

          <div className={`p-6 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <button
              onClick={handleFinishCreation}
              className={`w-full px-6 py-3 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900' 
                  : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
              }`}
            >
              Finish and Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateTrip;