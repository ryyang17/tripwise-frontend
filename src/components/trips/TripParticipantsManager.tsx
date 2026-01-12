import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Plus, Trash2, UserPlus, Edit3, Save, X } from 'lucide-react';
import { useTripParticipants } from '../../hooks/useTrip';
import { TripParticipant } from '../../types';
import { getAllUsers } from '../../services/apiUser';
import { User } from '../../types/User';


interface TripParticipantsManagerProps {
  theme: 'dark' | 'light';
}

const TripParticipantsManager: React.FC<TripParticipantsManagerProps> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const { participants, loading, error, fetchTripParticipants, addParticipant, removeParticipant, editParticipant } = useTripParticipants(tripId);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<number | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [newParticipant, setNewParticipant] = useState({
    userId: 0,
    userName: '',
    userEmail: '',
    role: 'member',
    isOwner: false
  });
  const [editData, setEditData] = useState({
    role: '',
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
      const users = await getAllUsers();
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

  const handleEditClick = (participant: TripParticipant) => {
    setEditingParticipant(participant.participantId);
    setEditData({
      role: participant.role || '',
      isOwner: participant.isOwner || participant.role === 'owner' || false
    });
  };

  const handleEditSave = async (participantId: number) => {
    setEditLoading(true);
    try {
      console.log('Updating participant:', participantId, 'with data:', editData);
      
      // Call edit and wait for completion
      await editParticipant(participantId, editData);
      
      // Force re-fetch to ensure UI reflects backend state
      await fetchTripParticipants(tripId);
      
      // Exit edit mode
      setEditingParticipant(null);
      setEditData({ role: '', isOwner: false });
      
    } catch (err) {
      console.error('Failed to edit participant:', err);
      alert('Failed to update participant. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditCancel = () => {
    setEditingParticipant(null);
    setEditData({ role: '', isOwner: false });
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
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors btn-primary--filled ${
            theme === 'dark'
              ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900'
              : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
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
        <div className={`mb-6 p-4 border rounded-lg ${theme === 'dark' ? 'border-yellow-600 bg-yellow-900 bg-opacity-10' : 'border-yellow-300 bg-white'}`}>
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
                className={`btn-primary--filled py-2 px-4 rounded-lg font-medium transition-colors ${theme === 'dark' ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900' : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'}`}
              >
                Add Participant
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={`py-2 px-4 rounded-lg font-medium ${
                  theme === 'dark' 
                    ? 'bg-gray-700 text-white hover:bg-gray-800' 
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
        
        {participants.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <UserPlus size={48} className="mx-auto mb-4 opacity-50" />
            <p>No participants found.</p>
            <p className="text-sm">The trip creator should automatically be added as a participant.</p>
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
                  theme === 'dark' ? 'border-yellow-600 bg-yellow-900 bg-opacity-10' : 'border-yellow-300 bg-yellow-50'
                }`}
              >
              <div className="flex-1">
                {editingParticipant === pid ? (
                  // Edit mode
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                        participant.isOwner || participant.role === 'owner' 
                          ? 'bg-yellow-500' 
                          : 'bg-blue-500'
                      }`}>
                        {displayName ? displayName.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{displayName}</h4>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {displayEmailOrRole}
                        </p>
                      </div>
                    </div>
                    <div className="ml-11 space-y-2">
                      <input
                        type="text"
                        value={editData.role}
                        onChange={(e) => setEditData(prev => ({ ...prev, role: e.target.value }))}
                        className={`w-full px-2 py-1 text-sm border rounded ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Role (e.g., member, co-organizer)"
                      />
                      <label className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={editData.isOwner}
                          onChange={(e) => setEditData(prev => ({ ...prev, isOwner: e.target.checked }))}
                          className="w-4 h-4 text-yellow-600 bg-gray-100 border-gray-300 rounded focus:ring-yellow-500 focus:ring-2"
                          disabled={editLoading}
                        />
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                          Trip Owner
                        </span>
                      </label>
                    </div>
                  </div>
                ) : (
                  // Display mode
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                      participant.isOwner || participant.role === 'owner' 
                        ? 'bg-yellow-500' 
                        : 'bg-blue-500'
                    }`}>
                      {displayName ? displayName.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                      <h4 className="font-medium">{displayName}</h4>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {displayEmailOrRole}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                {/* Owner badge - only show once */}
                {(participant.isOwner || participant.role === 'owner') && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-300">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-1"></span>
                    Owner
                  </span>
                )}
                
                {/* Role badge for non-owners */}
                {!(participant.isOwner || participant.role === 'owner') && (
                  <span className="text-xs px-3 py-1 rounded-full font-medium bg-blue-100 text-blue-800 border border-blue-300">
                    {participant.role && participant.role.toLowerCase() !== 'owner' 
                      ? participant.role.charAt(0).toUpperCase() + participant.role.slice(1) 
                      : 'Member'}
                  </span>
                )}
                
                <span className="text-xs text-gray-500">
                  ID: {pid}
                </span>
                
                {editingParticipant === pid ? (
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEditSave(pid)}
                      className={`text-green-500 hover:text-green-700 p-1 ${editLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      title="Save changes"
                      disabled={editLoading}
                    >
                      {editLoading ? (
                        <div className="animate-spin h-4 w-4 border-b-2 border-green-500 rounded-full"></div>
                      ) : (
                        <Save size={16} />
                      )}
                    </button>
                    <button
                      onClick={handleEditCancel}
                      className="text-gray-500 hover:text-gray-700 p-1"
                      title="Cancel edit"
                      disabled={editLoading}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEditClick(participant)}
                      className="text-blue-500 hover:text-blue-700 p-1"
                      title="Edit participant"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => handleRemoveParticipant(pid)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Remove participant"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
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