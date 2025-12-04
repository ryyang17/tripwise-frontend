import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Plus, Trash2, UserPlus } from 'lucide-react';
import { useTripParticipants } from '../../hooks/useTrip';
import { TripParticipant } from '../../types';
import { getAllUsersForTrip } from '../../services/apiTrips';
import { User } from '../../types/User';

interface TripParticipantsManagerProps {
  theme: 'dark' | 'light';
}

const TripParticipantsManager: React.FC<TripParticipantsManagerProps> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const { participants, loading, error, addParticipant, removeParticipant } = useTripParticipants(tripId);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [newParticipant, setNewParticipant] = useState({
    userId: 0,
    userName: '',
    userEmail: '',
    role: 'member',
    isOwner: false
  });

  // Fetch all users when component mounts or when add form is shown
  useEffect(() => {
    if (showAddForm) {
      fetchAllUsers();
    }
  }, [showAddForm]);

  const fetchAllUsers = async () => {
    try {
      setLoadingUsers(true);
      const users = await getAllUsersForTrip();
      setAllUsers(users);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleUserSelect = (userId: number) => {
    const selectedUser = allUsers.find(u => (u.id || u.userId) === userId);
    if (selectedUser) {
      setNewParticipant({
        userId: selectedUser.id || selectedUser.userId || userId,
        userName: selectedUser.username || selectedUser.name || '',
        userEmail: selectedUser.email || '',
        role: 'member',
        isOwner: false
      });
    }
  };

  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addParticipant(newParticipant);
      setNewParticipant({
        userId: 0,
        userName: '',
        userEmail: '',
        role: 'member',
        isOwner: false
      });
      setShowAddForm(false);
    } catch (err) {
      console.error('Failed to add participant:', err);
    }
  };

  const handleRemoveParticipant = async (participantId: number) => {
    if (window.confirm('Are you sure you want to remove this participant?')) {
      try {
        await removeParticipant(participantId);
      } catch (err) {
        console.error('Failed to remove participant:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Users className="mr-3 text-blue-500" size={28} />
          <h2 className="text-2xl font-bold">Trip Participants</h2>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            theme === 'dark'
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          <Plus size={16} />
          Add Participant
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          Error: {error}
        </div>
      )}

      {/* Add Participant Form */}
      {showAddForm && (
        <div className={`mb-6 p-4 border rounded-lg ${theme === 'dark' ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-gray-50'}`}>
          <h3 className="text-lg font-semibold mb-4">Add New Participant</h3>
          <form onSubmit={handleAddParticipant} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select User</label>
              {loadingUsers ? (
                <div className="flex items-center justify-center p-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                  <span className="ml-2 text-sm">Loading users...</span>
                </div>
              ) : (
                <select
                  value={newParticipant.userId}
                  onChange={(e) => handleUserSelect(parseInt(e.target.value))}
                  className={`w-full p-3 border rounded-lg ${
                    theme === 'dark' 
                      ? 'bg-gray-600 border-gray-500 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required
                >
                  <option value="">-- Select a user --</option>
                  {allUsers.map((user) => (
                    <option key={user.id || user.userId} value={user.id || user.userId}>
                      {user.username || user.name} ({user.email})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                value={newParticipant.userName}
                onChange={(e) => setNewParticipant(prev => ({ ...prev, userName: e.target.value }))}
                className={`w-full p-3 border rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-600 border-gray-500 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="Enter participant name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={newParticipant.userEmail}
                onChange={(e) => setNewParticipant(prev => ({ ...prev, userEmail: e.target.value }))}
                className={`w-full p-3 border rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-600 border-gray-500 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="Enter participant email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <input
                type="text"
                value={newParticipant.role}
                onChange={(e) => setNewParticipant(prev => ({ ...prev, role: e.target.value }))}
                className={`w-full p-3 border rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-600 border-gray-500 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                placeholder="e.g., member, co-organizer"
              />
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isOwner"
                checked={newParticipant.isOwner}
                onChange={(e) => setNewParticipant(prev => ({ ...prev, isOwner: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isOwner" className="text-sm font-medium">Trip Owner</label>
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 font-medium"
              >
                Add Participant
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={`py-2 px-4 rounded-lg font-medium ${
                  theme === 'dark' 
                    ? 'bg-gray-600 text-white hover:bg-gray-700' 
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Participants List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Current Participants ({participants.length})</h3>
        
        {/* Debug info */}
        <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} text-xs`}>
          <p><strong>Debug Info:</strong></p>
          <p>Trip ID: {tripId}</p>
          <p>Participants loaded: {participants.length}</p>
          <pre>{JSON.stringify(participants, null, 2)}</pre>
        </div>
        
        {participants.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <UserPlus size={48} className="mx-auto mb-4 opacity-50" />
            <p>No participants added yet.</p>
            <p className="text-sm">Add participants to enable shared expenses.</p>
          </div>
        ) : (
          participants.map((participant: TripParticipant) => {
            // Add safety check for participant data
            if (!participant || typeof participant !== 'object') {
              console.warn('Invalid participant data:', participant);
              return null;
            }
            const pid = participant.participantId || (participant as any).id || 0;
            const displayName = participant.userName || `User ${participant.userId}`;
            const displayEmailOrRole = participant.userEmail || participant.role || 'No email';

            return (
              <div
                key={pid || Math.random()}
                className={`flex items-center justify-between p-4 border rounded-lg ${
                  theme === 'dark' ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-gray-50'
                }`}
              >
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {displayName ? displayName.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div>
                    <h4 className="font-medium">{displayName}</h4>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {displayEmailOrRole}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`text-xs px-2 py-1 rounded ${
                  participant.isOwner 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {participant.isOwner ? 'Owner' : (participant.role ? participant.role[0].toUpperCase() + participant.role.slice(1) : 'Member')}
                </span>
                <span className="text-xs text-gray-500">
                  ID: {pid}
                </span>
                <button
                  onClick={() => handleRemoveParticipant(pid)}
                  className="text-red-500 hover:text-red-700 p-1"
                  title="Remove participant"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TripParticipantsManager;