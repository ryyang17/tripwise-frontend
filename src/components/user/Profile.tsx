import React, { useState, useEffect } from 'react';
import { LogOut, Edit3, Globe, X, Check, Loader, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../hooks/useUser';
import { useCurrency } from '../../hooks/useCurrency';
import { changePassword } from '../../services/authService';
import { UserProfile, Theme } from '../../types';
import CurrencySelector from '../common/CurrencySelector';
import '../LoggedPages.css';

interface ProfileProps {
  userId: number;
  trips: any[];
  theme: Theme;
}

const Profile: React.FC<ProfileProps> = ({ userId, trips, theme }) => {
  const navigate = useNavigate();
  const { logout: authLogout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { user: apiUser, loading, error, updateUserProfile } = useUser(userId);
  const { updatePreferredCurrency, getCurrencyInfo } = useCurrency();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editForm, setEditForm] = useState<UserProfile | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Load user data from API when available
  useEffect(() => {
    if (apiUser) {
      const safeUser: UserProfile = {
        ...apiUser,
        joinDate: apiUser.joinDate ?? '',
      };
      setProfile(safeUser);
      setEditForm(safeUser);
    }
  }, [apiUser]);

 

  // Calculate unique destinations
  const uniqueDestinations = new Set(trips.map(trip => trip.destination));
  const upcomingTrips = trips.filter(trip => new Date(trip.startDate) > new Date());

  // Handler for edit button
  const handleEditClick = () => {
    setIsEditing(true);
    setSaveSuccess(false);
    setErrors({});
  };

  // Handler for logout button
  const handleLogout = () => {
    authLogout();
    navigate('/login');
  };

  // Handler for input changes in the edit form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, type, value } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setEditForm(prev => prev ? {
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    } : prev);
  };

  // Handler for cancel edit button
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm(profile);
    setErrors({});
    setSaveSuccess(false);
  };

  // Handler for password input changes
  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    setPasswordError('');
    setPasswordSuccess(false);
  };

  // Handler for password change submit
  const handlePasswordChange = async () => {
    setPasswordError('');
    setPasswordSuccess(false);

    // Validate all fields are filled
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    // Validate new password matches confirmation
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match');
      return;
    }

    // Validate new password is at least 6 characters
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    // Validate new password is different from current password
    if (passwordForm.newPassword === passwordForm.currentPassword) {
      setPasswordError('New password must be different from current password');
      return;
    }

    setPasswordLoading(true);

    try {
      await changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
        passwordForm.confirmPassword
      );
      
      setPasswordSuccess(true);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error: any) {
      setPasswordError(error.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handler for saving profile changes
  const handleSaveProfile = async () => {
    if (!editForm) return;

    // Simple validation
    const newErrors: Partial<Record<keyof UserProfile, string>> = {};
    if (!editForm.username || editForm.username.trim() === '') {
      newErrors.username = 'Username is required';
    }
    if (!editForm.email || editForm.email.trim() === '') {
      newErrors.email = 'Email is required';
    }
    if (editForm.bio && editForm.bio.length > 200) {
      newErrors.bio = 'Bio must be 200 characters or less';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await updateUserProfile(userId, editForm);
      setProfile(editForm);
      setIsEditing(false);
      setSaveSuccess(true);
      // Update preferred currency if changed
      if (editForm.currency) {
        updatePreferredCurrency(editForm.currency);
      }
    } catch (err: any) {
      setErrors({ email: err.message || 'Failed to update profile' });
    }
  };

  return (
    <div className={`profile-page ${theme === 'dark' ? 'profile-page--dark' : ''}`}>
      <div className="profile-header">
        <div className="profile-header-gradient" />
        <div className="profile-header-accent" />
        
        <div className="profile-container">
          <div className="profile-sidebar">
            <div className="profile-card">
              <div className="profile-avatar">
                {(profile?.username?.charAt(0).toUpperCase()) || 'U'}
              </div>
              {profile ? (
                <>
                  <h2 className="profile-name">{profile.username}</h2>
                  <p className="profile-email">{profile.email}</p>
                </>
              ) : (
                <>
                  <div className="skeleton skeleton-text skeleton-name" />
                  <div className="skeleton skeleton-text skeleton-email" />
                </>
              )}

              <div className="profile-actions">
                {!isEditing && (
                  <>
                    <button
                      onClick={handleEditClick}
                      className="profile-btn profile-btn--edit"
                      disabled={!profile}
                    >
                      <Edit3 size={16} style={{ display: 'inline', marginRight: '6px' }} />
                      Edit Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="profile-btn profile-btn--logout"
                      disabled={!profile}
                    >
                      <LogOut size={16} style={{ display: 'inline', marginRight: '6px' }} />
                      Log Out
                    </button>
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="btn-primary btn-primary--outline"
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        background: 'transparent',
                        color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
                        borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0',
                        marginTop: '16px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
                        e.currentTarget.style.borderColor = '#faa935';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
                      }}
                    >
                      <ArrowLeft size={18} />
                      Back to Dashboard
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="profile-main">
            {/* Status Messages */}
            <div className="status-message-slot">
              {(loading || saveSuccess || error) && (
                <div className={`status-message ${saveSuccess ? 'status-message--success' : loading ? 'status-message--loading' : 'status-message--error'}`}>
                  {loading && <Loader size={18} className="animate-spin" />}
                  {saveSuccess && <Check size={18} />}
                  {error && <span>⚠️</span>}
                  <span>
                    {loading && 'Loading...'}
                    {saveSuccess && 'Profile updated successfully!'}
                    {error && error}
                  </span>
                </div>
              )}
            </div>

            {/* Edit Profile Form */}
            {isEditing && (
              <div className="profile-section">
                <h3 className="profile-section-title">
                  <Edit3 size={20} />
                  Edit Profile Information
                </h3>
                
                <form className="profile-form">
                  <div className="form-group">
                    <label className="form-label">Username *</label>
                      <input
                        type="text"
                        name="username"
                        value={editForm?.username || ''}
                        className="form-input"
                        placeholder="Enter your username"
                        readOnly
                        disabled
                      />
                    {errors.username && <p className="form-error">{errors.username}</p>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={editForm?.email || ''}
                        className="form-input"
                        placeholder="Enter your email"
                        readOnly
                        disabled
                      />
                    {errors.email && <p className="form-error">{errors.email}</p>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      name="location"
                      value={editForm?.location || ''}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Your location"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Favorite Destination</label>
                    <input
                      type="text"
                      name="favoriteDestination"
                      value={editForm?.favoriteDestination || ''}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Your favorite destination"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Travel Style</label>
                    <select
                      name="travelStyle"
                      value={editForm?.travelStyle || 'Adventure'}
                      onChange={handleInputChange}
                      className="form-input"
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

                  <div className="form-group">
                    <label className="form-label">Preferred Currency</label>
                    <CurrencySelector
                      value={editForm?.currency || 'EUR'}
                      onChange={(currency) => handleInputChange({ target: { name: 'currency', value: currency } } as any)}
                      theme={theme}
                      label=""
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Bio ({(editForm?.bio || '').length}/200)
                    </label>
                    <textarea
                      name="bio"
                      value={editForm?.bio || ''}
                      onChange={handleInputChange}
                      rows={3}
                      maxLength={200}
                      className="form-textarea"
                      placeholder="Tell us about yourself"
                    />
                    {errors.bio && <p className="form-error">{errors.bio}</p>}
                  </div>

                  <div className="form-group">
                    <label className="form-checkbox-label">
                      <input
                        type="checkbox"
                        name="notifications"
                        checked={editForm?.notifications ?? false}
                        onChange={handleInputChange}
                        className="form-checkbox"
                      />
                      <span className="form-checkbox-text">
                        Enable email notifications for trip updates and reminders
                      </span>
                    </label>
                  </div>
                </form>

                {/* Action Buttons */}
                <div className="form-actions">
                  <button
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className="form-btn form-btn--cancel"
                  >
                    <X size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="form-btn form-btn--save"
                  >
                    {loading ? (
                      <>
                        <Loader size={16} className="animate-spin" style={{ display: 'inline', marginRight: '6px' }} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={16} style={{ display: 'inline', marginRight: '6px' }} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Profile Details View */}
            {!isEditing && (
              <div className="profile-section">
                <h3 className="profile-section-title">
                  <Globe size={20} />
                  Profile Details
                </h3>

                <div className="profile-form">
                  <div className="form-group">
                    <p className="profile-detail-label">
                      Favorite Destination
                    </p>
                    <p className="profile-detail-value">
                      {profile?.favoriteDestination || 'Not specified'}
                    </p>
                  </div>

                  <div className="form-group">
                    <p className="profile-detail-label">
                      Travel Style
                    </p>
                    <p className="profile-detail-value">
                      {profile?.travelStyle}
                    </p>
                  </div>

                  <div className="form-group">
                    <p className="profile-detail-label">
                      Preferred Currency
                    </p>
                    <p className="profile-detail-value">
                      {profile?.currency ? (
                        <>
                          {getCurrencyInfo(profile.currency)?.symbol} {profile.currency} - {getCurrencyInfo(profile.currency)?.name}
                        </>
                      ) : (
                        'Not specified'
                      )}
                    </p>
                  </div>

                  <div className="form-group">
                    <p className="profile-detail-label">
                      Email Notifications
                    </p>
                    <p className="profile-detail-value">
                      {profile?.notifications ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Password Change Section (now inside edit profile form) */}
            {isEditing && (
              <div className="profile-section">
                <h3 className="profile-section-title" style={{display:'flex',alignItems:'center',gap:8}}>
                  <span>Change Password</span>
                </h3>
                <div className="profile-form" style={{maxWidth:400}}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordInputChange}
                      className="form-input"
                      autoComplete="current-password"
                      disabled={passwordLoading}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordInputChange}
                      className="form-input"
                      autoComplete="new-password"
                      disabled={passwordLoading}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordInputChange}
                      className="form-input"
                      autoComplete="new-password"
                      disabled={passwordLoading}
                    />
                  </div>
                  {passwordError && <p className="form-error">{passwordError}</p>}
                  {passwordSuccess && <p className="form-success" style={{color:'green',marginBottom:'10px'}}>Password successfully changed!</p>}
                  <button
                    onClick={handlePasswordChange}
                    disabled={passwordLoading}
                    className="form-btn form-btn--save"
                    style={{marginTop:'10px'}}
                  >
                    {passwordLoading ? (
                      <>
                        <Loader size={16} className="animate-spin" style={{ display: 'inline', marginRight: '6px' }} />
                        Changing Password...
                      </>
                    ) : (
                      <>
                        <Check size={16} style={{ display: 'inline', marginRight: '6px' }} />
                        Change Password
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Statistics */}
            <div className="profile-stats">
              <div className="profile-stat-card profile-stat-card--orange">
                <h3 className="profile-stat-label">
                  Total Trips
                </h3>
                <p className="profile-stat-value profile-stat-value--orange">
                  {trips.length}
                </p>
              </div>

              <div className="profile-stat-card profile-stat-card--green">
                <h3 className="profile-stat-label">
                  Destinations Visited
                </h3>
                <p className="profile-stat-value profile-stat-value--green">
                  {uniqueDestinations.size}
                </p>
              </div>

              <div className="profile-stat-card profile-stat-card--purple">
                <h3 className="profile-stat-label">
                  Upcoming Trips
                </h3>
                <p className="profile-stat-value profile-stat-value--purple">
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