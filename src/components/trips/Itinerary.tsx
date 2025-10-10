
import React, { useState } from 'react';
import { MapPin, Clock, DollarSign, Plus, Edit2, Trash2, X } from 'lucide-react';
import { useItinerary } from '../../hooks/useItinerary';
import { Activity, CreateActivityDto, UpdateActivityDto } from '../../types/itinerary';

interface ItineraryProps {
  tripId: number;
  theme: 'dark' | 'light';
  startDate: string;
  endDate: string;
  setCurrentView?: (view: string) => void;
}

const Itinerary: React.FC<ItineraryProps> = ({ tripId, theme, setCurrentView }) => {
  const { activities, addActivity, editActivity, removeActivity } = useItinerary(tripId);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newActivity, setNewActivity] = useState<CreateActivityDto>({
    tripId,
    name: '',
    description: '',
    time: '',
    location: '',
    estimatedCost: 0
  });

  const buttonClass = theme === 'dark' 
    ? 'bg-blue-600 text-white hover:bg-blue-700' 
    : 'bg-blue-500 text-white hover:bg-blue-600';

  const handleAddActivity = async () => {
    try {
      await addActivity(newActivity);
      setShowAddModal(false);
      setNewActivity({
        tripId,
        name: '',
        description: '',
        time: '',
        location: '',
        estimatedCost: 0
      });
    } catch (error) {
      console.error('Error adding activity:', error);
    }
  };

  const handleUpdateActivity = async () => {
    if (!editingActivity?.activityId) return;
    try {
      const updateDto: UpdateActivityDto = {
        tripId: editingActivity.tripId,
        name: editingActivity.name,
        description: editingActivity.description,
        time: editingActivity.time,
        location: editingActivity.location,
        estimatedCost: editingActivity.estimatedCost,
        activityId: editingActivity.activityId
      };
      await editActivity(editingActivity.activityId, updateDto);
      setEditingActivity(null);
    } catch (error) {
      console.error('Error updating activity:', error);
    }
  };

  const handleDeleteActivity = async (activityId: number) => {
    try {
      await removeActivity(activityId);
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  };

  return (
    <div className={`min-h-screen p-6 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-4xl mx-auto p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-gray-900'}`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            {setCurrentView && (
              <button
                onClick={() => setCurrentView("trips")}
                className={`px-4 py-2 rounded-lg ${
                  theme === "dark"
                    ? "bg-slate-700 text-white hover:bg-slate-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                ← Back to Trips
              </button>
            )}
            <h2 className="text-2xl font-bold">Trip Itinerary</h2>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className={`px-4 py-2 rounded-lg ${buttonClass} flex items-center gap-2`}
          >
            <Plus size={20} />
            Add Activity
          </button>
        </div>

        {activities.length === 0 ? (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">No activities yet</p>
            <p className="text-sm">Click "Add Activity" to start planning your itinerary</p>
          </div>
        ) : (
          <div className="space-y-6">
            {activities.map(activity => (
              <div
                key={activity.activityId}
                className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'} hover:shadow-md transition-shadow`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2">{activity.name}</h3>
                    <div className="space-y-2">
                      {activity.time && (
                        <div className="flex items-center gap-2">
                          <Clock className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                          <span className="text-sm">{activity.time}</span>
                        </div>
                      )}
                      {activity.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                          <span className="text-sm">{activity.location}</span>
                        </div>
                      )}
                      {activity.estimatedCost > 0 && (
                        <div className="flex items-center gap-2">
                          <DollarSign className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} size={16} />
                          <span className="text-sm">${activity.estimatedCost.toFixed(2)}</span>
                        </div>
                      )}
                      {activity.description && (
                        <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => setEditingActivity(activity)}
                      className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-600' : 'hover:bg-gray-200'}`}
                    >
                      <Edit2 size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
                    </button>
                    <button
                      onClick={() => activity.activityId && handleDeleteActivity(activity.activityId)}
                      className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-600' : 'hover:bg-gray-200'}`}
                    >
                      <Trash2 size={16} className={theme === 'dark' ? 'text-red-400' : 'text-red-500'} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`max-w-md w-full p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Add New Activity</h3>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Activity Name</label>
                  <input
                    type="text"
                    value={newActivity.name}
                    onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Time</label>
                  <input
                    type="time"
                    value={newActivity.time}
                    onChange={(e) => setNewActivity({...newActivity, time: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Location</label>
                  <input
                    type="text"
                    value={newActivity.location}
                    onChange={(e) => setNewActivity({...newActivity, location: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Estimated Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newActivity.estimatedCost}
                    onChange={(e) => setNewActivity({...newActivity, estimatedCost: parseFloat(e.target.value) || 0})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({...newActivity, description: e.target.value})}
                    rows={3}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowAddModal(false)} className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-gray-200 text-gray-800'}`}>Cancel</button>
                <button onClick={handleAddActivity} className={`px-4 py-2 rounded-lg ${buttonClass}`}>Save</button>
              </div>
            </div>
          </div>
        )}

        {editingActivity && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`max-w-md w-full p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Edit Activity</h3>
                <button onClick={() => setEditingActivity(null)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Activity Name</label>
                  <input
                    type="text"
                    value={editingActivity.name}
                    onChange={(e) => setEditingActivity({...editingActivity, name: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Time</label>
                  <input
                    type="time"
                    value={editingActivity.time}
                    onChange={(e) => setEditingActivity({...editingActivity, time: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Location</label>
                  <input
                    type="text"
                    value={editingActivity.location}
                    onChange={(e) => setEditingActivity({...editingActivity, location: e.target.value})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Estimated Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingActivity.estimatedCost}
                    onChange={(e) => setEditingActivity({...editingActivity, estimatedCost: parseFloat(e.target.value) || 0})}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
                  <textarea
                    value={editingActivity.description}
                    onChange={(e) => setEditingActivity({...editingActivity, description: e.target.value})}
                    rows={3}
                    className={`w-full p-2 rounded border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setEditingActivity(null)} className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-gray-200 text-gray-800'}`}>Cancel</button>
                <button onClick={handleUpdateActivity} className={`px-4 py-2 rounded-lg ${buttonClass}`}>Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Itinerary;
