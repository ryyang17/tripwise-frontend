import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Clock, DollarSign, FileText, Map, Trash2, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UpdateActivityDto, Location } from '../../types/itinerary';
import { useItinerary } from '../../hooks/useItinerary';
import { useSingleTrip } from '../../hooks/useTrip';
import { useBudget } from '../../hooks/useBudget';
import { Theme } from '../../types';
import LeafletMapComponent from '../maps/LeafletMapComponent';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';

const EditActivity: React.FC<{ theme: Theme }> = ({ theme }) => {
  const { id, activityId } = useParams();
  const tripId = Number(id);
  useAuth();
  const { activities, editActivity, removeActivity } = useItinerary(tripId);
  const { trip } = useSingleTrip(tripId);
  const { budget, fetchBudget } = useBudget();
  const navigate = useNavigate();
  const activity = activities.find(a => a.activityId === Number(activityId));
  const [showMap, setShowMap] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<UpdateActivityDto | null>(null);
  const [activityCurrency, setActivityCurrency] = useState<string>('EUR');
  const [deleteModal, setDeleteModal] = useState(false);

  // Fetch budget for the trip to get the currency
  useEffect(() => {
    if (tripId) {
      fetchBudget(tripId);
    }
  }, [tripId, fetchBudget]);

  // Set activity currency when budget is loaded
  useEffect(() => {
    if (budget?.currency) {
      setActivityCurrency(budget.currency);
    }
  }, [budget]);

  useEffect(() => {
    if (activity) {
      setForm({ 
        tripId: activity.tripId,
        name: activity.name,
        description: activity.description,
        date: activity.date || '',
        time: activity.time,
        location: activity.location,
        locationDetails: activity.locationDetails,
        estimatedCost: activity.estimatedCost,
        activityId: activity.activityId! 
      });
    }
  }, [activity]);

  if (!form) return (
    <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>Loading activity...</p>
      </div>
    </div>
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value } as UpdateActivityDto);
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
      
      await editActivity(form.activityId, cleanedForm);
      navigate(`/itinerary/${tripId}`);
    } catch (error) {
      console.error('Error updating activity:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update activity. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleteModal(true);
  };

  const confirmDelete = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      await removeActivity(form!.activityId);
      navigate(`/itinerary/${tripId}`);
    } catch (error) {
      console.error('Error deleting activity:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete activity. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
      setDeleteModal(false);
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <DeleteConfirmationModal
        isOpen={deleteModal}
        title="Delete Activity"
        message={`Are you sure you want to delete "${form?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        isLoading={isSubmitting}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal(false)}
      />
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <MapPin className="w-7 h-7" />
            Edit Activity
          </h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Update your activity details.</p>
          {error && (
            <div className={`mb-4 p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
              <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>{error}</p>
            </div>
          )}
          <div className="space-y-6">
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
                  value={form.date || ''} 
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
                <div className="flex items-center gap-2">
                  <input 
                    name="estimatedCost" 
                    value={form.estimatedCost} 
                    onChange={e => setForm({ ...form, estimatedCost: Number(e.target.value) } as UpdateActivityDto)} 
                    type="number" 
                    step="0.01" 
                    placeholder="0.00" 
                    className={`flex-1 px-4 py-3 rounded-lg border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                  <select
                    value={activityCurrency}
                    onChange={e => setActivityCurrency(e.target.value)}
                    className={`px-4 py-3 rounded-lg border ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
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
                      ? 'border-slate-600 text-gray-300 bg-slate-700 hover:bg-slate-600' 
                      : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  data-testid="activity-delete-btn"
                  className={`px-6 py-3 border rounded-lg transition-colors ${
                    isSubmitting
                      ? theme === 'dark'
                        ? 'bg-gray-400 border-gray-400 text-gray-200 cursor-not-allowed'
                        : 'bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed'
                      : theme === 'dark'
                        ? 'border-red-600 text-red-400 hover:bg-red-600 hover:text-white'
                        : 'border-red-500 text-red-600 hover:bg-red-500 hover:text-white'
                  } flex items-center gap-2`}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  data-testid="activity-save-btn"
                  className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                    isSubmitting 
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                      : theme === 'dark' 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  {isSubmitting ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
        {/* Map */}
        {showMap && (
          <div className="mt-8">
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Select Location on Map
            </h3>
            <LeafletMapComponent
              theme={theme}
              height="500px"
              onLocationSelect={handleLocationSelect}
              enableLocationSearch={true}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EditActivity;
