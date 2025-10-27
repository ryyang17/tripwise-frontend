import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Clock, DollarSign, FileText, Map, Calendar } from 'lucide-react';
import { CreateActivityDto, Location } from '../../types/itinerary';
import { useItinerary } from '../../hooks/useItinerary';
import { useSingleTrip } from '../../hooks/useTrip';
import { Theme } from '../../types';
import LeafletMapComponent from '../maps/LeafletMapComponent';

const CreateActivity: React.FC<{ theme: Theme }> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const { addActivity } = useItinerary(tripId);
  const { trip, loading: tripLoading } = useSingleTrip(tripId);
  const navigate = useNavigate();
  const [showMap, setShowMap] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CreateActivityDto>({
    tripId,
    name: '',
    description: '',
    date: '',
    time: '',
    location: '',
    locationDetails: undefined,
    estimatedCost: 0
  });

  // Set default center for map to trip destination if available
  const mapCenter = trip?.destinationCoords ? 
    { lat: trip.destinationCoords.lat, lng: trip.destinationCoords.lng } : 
    { lat: 52.3676, lng: 4.9041 }; // Amsterdam as fallback

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLocationSelect = (location: Location) => {
    setForm({
      ...form,
      location: location.address,
      locationDetails: location
    });
    setShowMap(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Clean up form data before sending
      const cleanedForm = {
        ...form,
        date: form.date || undefined, // Convert empty string to undefined
        time: form.time || undefined, // Convert empty string to undefined
        estimatedCost: Number(form.estimatedCost) || 0 // Ensure it's a number
      };
      
      console.log('Creating activity with data:', cleanedForm);
      const result = await addActivity(cleanedForm);
      console.log('Activity created successfully:', result);
      navigate(`/itinerary/${tripId}`, { replace: true });
    } catch (error) {
      console.error('Error creating activity:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create activity. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-4xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <h2 className={`text-2xl font-bold mb-6 flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          <MapPin className="w-6 h-6 mr-2" />
          Add Activity
        </h2>
        
        {error && (
          <div className={`mb-4 p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
            <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>
              {error}
            </p>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <FileText className="w-4 h-4 inline mr-1" />
                  Activity Name
                </label>
                <input 
                  name="name" 
                  value={form.name} 
                  onChange={handleChange} 
                  placeholder="Enter activity name" 
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required 
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Activity Date
                </label>
                <input 
                  name="date" 
                  value={form.date} 
                  onChange={handleChange} 
                  type="date" 
                  min={trip?.startDate}
                  max={trip?.endDate}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
                {trip && (
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Trip dates: {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <Clock className="w-4 h-4 inline mr-1" />
                  Time
                </label>
                <input 
                  name="time" 
                  value={form.time} 
                  onChange={handleChange} 
                  type="time" 
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Location
                </label>
                <div className="flex gap-2">
                  <input 
                    name="location" 
                    value={form.location} 
                    onChange={handleChange} 
                    placeholder="Enter location or use map" 
                    className={`flex-1 px-4 py-3 rounded-lg border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowMap(!showMap)}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      showMap
                        ? theme === 'dark' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-blue-500 border-blue-500 text-white'
                        : theme === 'dark' ? 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Map className="w-4 h-4" />
                  </button>
                </div>
                {form.locationDetails && (
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                    ✓ Location coordinates saved
                  </p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Estimated Cost
                </label>
                <input 
                  name="estimatedCost" 
                  value={form.estimatedCost} 
                  onChange={e => setForm({ ...form, estimatedCost: Number(e.target.value) })} 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00" 
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Description
                </label>
                <textarea 
                  name="description" 
                  value={form.description} 
                  onChange={handleChange} 
                  placeholder="Add activity description..." 
                  rows={4}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none`}
                />
              </div>
              
              <div className="flex gap-4 mt-8">
                <button 
                  type="button" 
                  onClick={() => navigate(-1)} 
                  className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${
                    theme === 'dark' 
                      ? 'border-slate-600 text-gray-300 hover:bg-slate-700' 
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                    isSubmitting 
                      ? theme === 'dark' 
                        ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : theme === 'dark' 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  {isSubmitting ? 'Creating...' : 'Add Activity'}
                </button>
              </div>
            </form>
          </div>
          
          {/* Map */}
          {showMap && (
            <div>
              <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Select Location on Map
              </h3>
              <LeafletMapComponent
                theme={theme}
                center={mapCenter}
                height="500px"
                onLocationSelect={handleLocationSelect}
                enableLocationSearch={true}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateActivity;
