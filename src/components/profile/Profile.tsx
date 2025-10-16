import React, { useState, useEffect } from 'react';
import { User, LogOut, Edit3, Mail, MapPin, Calendar, Globe, X, Check, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../hooks/useUser';

interface ProfileProps {
  user: {
    name: string;
    bio: string;
  };
  trips: any[];
  theme: 'dark' | 'light';
}

interface UserProfile {
  name: string;
  email: string;
  bio: string;
  location: string;
  joinDate: string;
  favoriteDestination: string;
  travelStyle: string;
  notifications: boolean;
  currency: string;
}

const Profile: React.FC<ProfileProps> = ({ user, trips, theme }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutMessage, setShowLogoutMessage] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Using the mock userId = 1 (since we don't have authentication yet)
  const MOCK_USER_ID = 1;
  const { user: apiUser, loading, error, updateUserProfile } = useUser(MOCK_USER_ID);

  // Mock user profile with additional data
  const [profile, setProfile] = useState<UserProfile>({
    name: user.name || 'John Doe',
    email: 'john.doe@example.com',
    bio: user.bio || 'Adventure seeker and travel enthusiast.',
    location: 'San Francisco, CA',
    joinDate: 'January 2024',
    favoriteDestination: 'Tokyo, Japan',
    travelStyle: 'Adventure',
    notifications: true,
    currency: 'USD'
  });

  // Form state for editing
  const [editForm, setEditForm] = useState<UserProfile>(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});

  // Load user data from API when available
  useEffect(() => {
    if (apiUser) {
      const loadedProfile: UserProfile = {
        name: apiUser.name,
        email: apiUser.email,
        bio: apiUser.bio || '',
        location: apiUser.location || '',
        joinDate: apiUser.joinDate || 'January 2024',
        favoriteDestination: apiUser.favoriteDestination || '',
        travelStyle: apiUser.travelStyle || 'Adventure',
        notifications: apiUser.notifications ?? true,
        currency: apiUser.currency || 'USD'
      };
      setProfile(loadedProfile);
      setEditForm(loadedProfile);
    }
  }, [apiUser]);

  const bgClass = theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50';
  const cardClass = theme === 'dark' ? 'bg-slate-800' : 'bg-white';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const subtextClass = theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  const inputClass = theme === 'dark' 
    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500';

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof UserProfile, string>> = {};
    
    if (!editForm.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!editForm.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (editForm.bio.length > 200) {
      newErrors.bio = 'Bio must be less than 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditClick = () => {
    setEditForm(profile);
    setErrors({});
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditForm(profile);
    setErrors({});
    setIsEditing(false);
  };

  const handleSaveProfile = async () => {
    if (validateForm()) {
      try {
        // Prepare the complete user data with all fields
        const userDataToUpdate = {
          name: editForm.name,
          email: editForm.email,
          bio: editForm.bio,
          location: editForm.location,
          joinDate: editForm.joinDate,
          favoriteDestination: editForm.favoriteDestination,
          travelStyle: editForm.travelStyle,
          notifications: editForm.notifications,
          currency: editForm.currency
        };

        // Call the API to update the user
        await updateUserProfile(MOCK_USER_ID, userDataToUpdate);
        
        // Update local state
        setProfile(editForm);
        setIsEditing(false);
        
        // Show success message
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } catch (err) {
        console.error('Failed to update profile:', err);
        // You can add error handling UI here if needed
        alert('Failed to update profile. Please try again.');
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setEditForm({
      ...editForm,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error for this field
    if (errors[name as keyof UserProfile]) {
      setErrors({
        ...errors,
        [name]: undefined
      });
    }
  };

  const handleLogout = () => {
    setShowLogoutMessage(true);
    setTimeout(() => {
      setShowLogoutMessage(false);
    }, 3000);
  };

  // Calculate unique destinations
  const uniqueDestinations = new Set(trips.map(trip => trip.destination));
  const upcomingTrips = trips.filter(trip => new Date(trip.startDate) > new Date());

  return (
    <div className={`min-h-screen py-8 px-4 ${bgClass} ${textClass}`}>
      <div className="max-w-5xl mx-auto">
        {/* Header Navigation */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/')}
            className={`px-4 py-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-slate-700 text-white hover:bg-slate-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ← Back to Dashboard
          </button>
          
          {/* Status Messages */}
          <div className="flex gap-2">
            {loading && (
              <div className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                theme === 'dark' 
                  ? 'bg-blue-900 text-blue-200' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                <Loader className="w-4 h-4 animate-spin" />
                Loading...
              </div>
            )}
            
            {saveSuccess && (
              <div className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                theme === 'dark' 
                  ? 'bg-green-900 text-green-200' 
                  : 'bg-green-100 text-green-800'
              }`}>
                <Check className="w-4 h-4" />
                Profile updated successfully!
              </div>
            )}
            
            {showLogoutMessage && (
              <div className={`px-4 py-2 rounded-lg ${
                theme === 'dark' 
                  ? 'bg-yellow-900 text-yellow-200' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                Logout functionality will be implemented with authentication
              </div>
            )}
            
            {error && (
              <div className={`px-4 py-2 rounded-lg ${
                theme === 'dark' 
                  ? 'bg-red-900 text-red-200' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Profile Card */}
        <div className={`rounded-2xl shadow-lg overflow-hidden ${cardClass}`}>
          <div className="p-8">
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-8 gap-6">
              <div className="flex items-start gap-6">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                  theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'
                }`}>
                  <User className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                </div>
                <div>
                  <h2 className={`text-3xl font-bold mb-2 ${textClass}`}>{profile.name}</h2>
                  <p className={`mb-2 ${subtextClass}`}>{profile.bio}</p>
                  <div className={`flex flex-wrap gap-4 text-sm ${subtextClass}`}>
                    <div className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      <span>{profile.email}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Joined {profile.joinDate}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {!isEditing && (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleLogout}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'border-2 border-slate-600 text-gray-300 hover:bg-slate-700'
                        : 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                  <button
                    onClick={handleEditClick}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Profile
                  </button>
                </div>
              )}
            </div>

            {/* Edit Profile Form */}
            {isEditing ? (
              <div className={`p-6 rounded-xl mb-8 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <h3 className={`text-xl font-bold mb-6 ${textClass}`}>Edit Profile Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={editForm.name}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                      placeholder="Enter your name"
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={editForm.email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                      placeholder="Enter your email"
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>

                  {/* Location */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>Location</label>
                    <input
                      type="text"
                      name="location"
                      value={editForm.location}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                      placeholder="Your location"
                    />
                  </div>

                  {/* Favorite Destination */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>Favorite Destination</label>
                    <input
                      type="text"
                      name="favoriteDestination"
                      value={editForm.favoriteDestination}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                      placeholder="Your favorite destination"
                    />
                  </div>

                  {/* Travel Style */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>Travel Style</label>
                    <select
                      name="travelStyle"
                      value={editForm.travelStyle}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                    >
                      <option value="Adventure">Adventure</option>
                      <option value="Relaxation">Relaxation</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Business">Business</option>
                      <option value="Family">Family</option>
                      <option value="Luxury">Luxury</option>
                      <option value="Budget">Budget</option>
                    </select>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>Preferred Currency</label>
                    <select
                      name="currency"
                      value={editForm.currency}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                    </select>
                  </div>

                  {/* Bio - Full Width */}
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${subtextClass}`}>
                      Bio ({editForm.bio.length}/200)
                    </label>
                    <textarea
                      name="bio"
                      value={editForm.bio}
                      onChange={handleInputChange}
                      rows={3}
                      maxLength={200}
                      className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${inputClass}`}
                      placeholder="Tell us about yourself"
                    />
                    {errors.bio && <p className="text-red-500 text-sm mt-1">{errors.bio}</p>}
                  </div>

                  {/* Notifications Toggle */}
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="notifications"
                        checked={editForm.notifications}
                        onChange={handleInputChange}
                        className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className={`text-sm ${subtextClass}`}>
                        Enable email notifications for trip updates and reminders
                      </span>
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6 justify-end">
                  <button
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-slate-600 text-white hover:bg-slate-500 disabled:opacity-50'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50'
                    }`}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
                        : 'bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50'
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Profile Details View */
              <div className={`p-6 rounded-xl mb-8 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <h3 className={`text-xl font-bold mb-4 ${textClass}`}>Profile Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className={`text-sm ${subtextClass}`}>Favorite Destination</p>
                    <p className={`font-medium flex items-center gap-2 ${textClass}`}>
                      <Globe className="w-4 h-4" />
                      {profile.favoriteDestination}
                    </p>
                  </div>
                  <div>
                    <p className={`text-sm ${subtextClass}`}>Travel Style</p>
                    <p className={`font-medium ${textClass}`}>{profile.travelStyle}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${subtextClass}`}>Preferred Currency</p>
                    <p className={`font-medium ${textClass}`}>{profile.currency}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${subtextClass}`}>Email Notifications</p>
                    <p className={`font-medium ${textClass}`}>
                      {profile.notifications ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-900'}`}>
                  Total Trips
                </h3>
                <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
                  {trips.length}
                </p>
              </div>
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-green-900/30' : 'bg-green-50'}`}>
                <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-green-300' : 'text-green-900'}`}>
                  Destinations Visited
                </h3>
                <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                  {uniqueDestinations.size}
                </p>
              </div>
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-purple-300' : 'text-purple-900'}`}>
                  Upcoming Trips
                </h3>
                <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-700'}`}>
                  {upcomingTrips.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;