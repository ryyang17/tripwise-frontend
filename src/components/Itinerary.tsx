import React from 'react';
import { Calendar, MapPin, Plane, Hotel, Activity } from 'lucide-react';

type ActivityType = {
  time: string;
  description: string;
};

type DaySchedule = {
  activities: ActivityType[];
};

type AccommodationType = {
  name: string;
  address: string;
  checkIn: string;
  checkOut: string;
};

type TripType = {
  name: string;
  startDate: string;
  endDate: string;
  transportation: string;
  destinations: string[];
  schedule?: DaySchedule[];
  accommodation?: AccommodationType[];
};

type ItineraryProps = {
  trip: TripType;
  theme: 'dark' | 'light';
};

const Itinerary: React.FC<ItineraryProps> = ({ trip, theme }) => {
  const bgClass = theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-gray-900';
  const cardClass = theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50';
  const iconClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';

  return (
    <div className={`p-6 rounded-lg shadow-lg ${bgClass}`}>
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <MapPin className={iconClass} size={24} />
          {trip.name}
        </h2>
      </div>

      {/* Main Trip Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className={`p-4 rounded-lg ${cardClass}`}>
          <div className="flex items-center gap-2 mb-2">
            <Calendar className={iconClass} size={20} />
            <h3 className="font-semibold">Dates</h3>
          </div>
          <p>From: {new Date(trip.startDate).toLocaleDateString()}</p>
          <p>To: {new Date(trip.endDate).toLocaleDateString()}</p>
        </div>
        <div className={`p-4 rounded-lg ${cardClass}`}>
          <div className="flex items-center gap-2 mb-2">
            <Plane className={iconClass} size={20} />
            <h3 className="font-semibold">Transportation</h3>
          </div>
          <p className="capitalize">{trip.transportation}</p>
        </div>
      </div>

      {/* Destinations List */}
      <div className={`p-4 rounded-lg ${cardClass} mb-6`}>
        <div className="flex items-center gap-2 mb-3">
          <MapPin className={iconClass} size={20} />
          <h3 className="font-semibold">Destinations</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {trip.destinations.map((destination, index) => (
            <span 
              key={index}
              className={`px-3 py-1 rounded-full ${
                theme === 'dark' ? 'bg-slate-600 text-gray-200' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {destination}
            </span>
          ))}
        </div>
      </div>

      {/* Daily Schedule */}
      <div className={`p-4 rounded-lg ${cardClass}`}>
        <div className="flex items-center gap-2 mb-3">
          <Activity className={iconClass} size={20} />
          <h3 className="font-semibold">Daily Schedule</h3>
        </div>
        <div className="space-y-4">
          {trip.schedule?.map((day, index) => (
            <div key={index} className={`p-3 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-white'}`}>
              <h4 className="font-medium mb-2">Day {index + 1}</h4>
              <ul className="space-y-2">
                {day.activities.map((activity, actIndex) => (
                  <li key={actIndex} className="flex items-start gap-2">
                    <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      {activity.time}
                    </span>
                    <span>{activity.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Accommodation */}
      <div className={`p-4 rounded-lg ${cardClass} mt-6`}>
        <div className="flex items-center gap-2 mb-3">
          <Hotel className={iconClass} size={20} />
          <h3 className="font-semibold">Accommodation</h3>
        </div>
        {trip.accommodation?.map((place, index) => (
          <div key={index} className="mb-4">
            <h4 className="font-medium">{place.name}</h4>
            <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
              {place.address}
            </p>
            <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
              Check-in: {place.checkIn} | Check-out: {place.checkOut}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Itinerary;
