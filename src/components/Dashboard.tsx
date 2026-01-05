import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Theme } from '../types';
import { Plane, User, Wallet, MapPin, Calendar, Map, Navigation, LogOut, Tag } from 'lucide-react';
import BookingIntegration from './bookings/BookingIntegration';
import RoutePlanner from './maps/RoutePlanner';
import Logo from '../Logo.png';
import { getCurrentUser } from '../services/authService';
import './LoggedPages.css';

interface DashboardProps {
  theme: Theme;
  trips: Array<any>;
  budgets: any;
  toggleTheme: () => void;
  userId: number;
}

const Dashboard: React.FC<DashboardProps> = ({ theme, trips, budgets, toggleTheme, userId }) => {
  const navigate = useNavigate();
  const { logout: authLogout } = useAuth();
  const currentUser = getCurrentUser();

  const handleLogout = () => {
    authLogout();
    navigate('/login');
  };
  const [showBookingSearch, setShowBookingSearch] = useState(false);
  const [selectedTripForBooking, setSelectedTripForBooking] = useState<any>(null);
  const [showMapsView, setShowMapsView] = useState(false);
  const [selectedTripForMaps, setSelectedTripForMaps] = useState<any>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Dynamically import gsap/all for TextPlugin
    import('gsap/all').then(gsapAll => {
      const gsap = gsapAll.gsap || gsapAll.default;
      const TextPlugin = gsapAll.TextPlugin;
      if (TextPlugin) {
        gsap.registerPlugin(TextPlugin);
      }
      if (titleRef.current) {
        const text = 'Welcome to Your Trip Planner';
        titleRef.current.textContent = '';
        gsap.to(titleRef.current, {
          duration: 2.5,
          text: text,
          ease: 'none',
          onStart: () => {
            titleRef.current!.textContent = '';
          },
        });
      }
    });
  }, []);
  return (
    <div className={`dashboard-page ${theme === 'dark' ? 'dashboard-page--dark' : ''}`}>
      {/* Hero Section */}
      <div className="dashboard-hero">
        <div className="dashboard-hero-gradient" />
        <div className="dashboard-hero-accent" />
        
        <nav className="dashboard-nav">
          <img src={Logo} alt="TripWise" className="dashboard-nav-logo" />
          <div className="dashboard-nav-links">
            <Link to="/profile" className="dashboard-nav-btn">
              <User size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Profile
            </Link>
            <Link to="/budget/overview" className="dashboard-nav-btn">
              <Wallet size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Budget
            </Link>
              <Link to="/bookings" className="dashboard-nav-btn">
                <Plane size={16} style={{ display: 'inline', marginRight: '6px' }} />
                Booking
              </Link>
              <Link to="/routes" className="dashboard-nav-btn">
                <Map size={16} style={{ display: 'inline', marginRight: '6px' }} />
                Map
              </Link>
              <Link to="/categories" className="dashboard-nav-btn">
                <Tag size={16} style={{ display: 'inline', marginRight: '6px' }} />
                Expense Category
              </Link>
            <button 
              type="button" 
              className="dashboard-nav-btn" 
              onClick={toggleTheme}
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            {currentUser && (
              <button 
                type="button" 
                className="dashboard-nav-btn dashboard-nav-btn--filled" 
                onClick={handleLogout}
              >
                <LogOut size={16} style={{ display: 'inline', marginRight: '6px' }} />
                Logout
              </button>
            )}
          </div>
        </nav>

        <div className="dashboard-content">
          <h1 
            ref={titleRef}
            className="dashboard-title"
            style={{ minHeight: '2em' }}
          >
            Welcome to Your Trip Planner
          </h1>
          <p className="dashboard-subtitle">
            Manage your trips effortlessly and stay within budget.
          </p>

          <div className="dashboard-buttons">
            <Link to="/trips" className="btn-primary btn-primary--outline">
              View My Trips
            </Link>
            <Link to="/trips/create" className="btn-primary btn-primary--filled">
              Plan a Trip
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Trips and Budgets Section */}
      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
          {/* Recent Trips */}
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>
              Recent Trips
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {trips.slice(0, 3).map((trip) => (
                <div
                  key={trip.id}
                  style={{
                    padding: '20px',
                    borderRadius: '12px',
                    background: '#fff',
                    border: '1px solid rgba(250, 169, 53, 0.2)',
                    boxShadow: '0 10px 40px rgba(11, 39, 39, 0.08)'
                  }}
                >
                  <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                    {trip.destination}
                    {trip.name && (
                      <span style={{ marginLeft: '8px', fontSize: '14px', fontWeight: '500', color: '#6e7074' }}>
                        {trip.name}
                      </span>
                    )}
                  </h3>
                  <p style={{ color: '#6e7074', fontSize: '14px', marginBottom: '12px' }}>
                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                  <button
                    className="btn-primary btn-primary--filled"
                    onClick={() => navigate(`/trips/edit/${trip.tripId || trip.id}`)}
                    style={{ width: '100%', marginTop: '12px' }}
                  >
                    Edit Trip
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Budget Overview */}
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px' }}>
              Budget Overview
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {trips.map((trip) => {
                const budget = budgets?.find((b: any) => 
                  (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId)
                );
                return (
                  <div 
                    key={trip.tripId} 
                    style={{
                      padding: '20px',
                      borderRadius: '12px',
                      background: '#fff',
                      border: '1px solid rgba(250, 169, 53, 0.2)',
                      boxShadow: '0 10px 40px rgba(11, 39, 39, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                        {trip.tripName}
                      </h3>
                      <div style={{ color: '#6e7074', fontSize: '14px' }}>
                        Budget: {budget ? `${budget.totalBudget} ${budget.currency}` : 'No budget'}
                      </div>
                    </div>
                    <button
                      className="btn-primary btn-primary--filled"
                      onClick={() => budget
                        ? navigate(`/budget/edit/${trip.tripId}/${budget.budgetId}`)
                        : navigate(`/budget/create/${trip.tripId}`)
                      }
                      style={{ width: '100%' }}
                    >
                      {budget ? 'Edit Budget' : 'Create Budget'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Booking Section */}
      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{
          borderRadius: '12px',
          boxShadow: '0 20px 60px rgba(11, 39, 39, 0.08)',
          padding: '32px',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: '#faa935',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Plane className="w-6 h-6" style={{ color: '#fff' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 4px 0' }}>
                  Find Best Flight Deals
                </h2>
                <p style={{ color: '#6e7074', margin: 0, fontSize: '14px' }}>
                  Compare prices and find the best flight options for your trips
                </p>
              </div>
            </div>
            <Wallet style={{ width: '24px', height: '24px', color: '#4caf50' }} />
          </div>

          {trips.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>
                Book flights for your trips:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #e0e0e0',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: '#f9f9f9'
                    }}
                    onClick={() => {
                      setSelectedTripForBooking(trip);
                      setShowBookingSearch(true);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 10px 30px rgba(250, 169, 53, 0.2)';
                      e.currentTarget.style.borderColor = '#faa935';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                      e.currentTarget.style.borderColor = '#e0e0e0';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin style={{ width: '16px', height: '16px', color: '#faa935' }} />
                        <h4 style={{ fontWeight: '700', margin: 0, fontSize: '14px' }}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Plane style={{ width: '14px', height: '14px', color: '#6e7074' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#6e7074' }}>
                      <Calendar style={{ width: '12px', height: '12px' }} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <span style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      background: 'rgba(250, 169, 53, 0.15)',
                      color: '#0b2727',
                      marginTop: '8px'
                    }}>
                      Click to search flights
                    </span>
                  </div>
                ))}
              </div>
              
              {trips.length > 3 && (
                <div style={{ textAlign: 'center' }}>
                  <Link 
                    to="/trips"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      color: '#faa935',
                      textDecoration: 'none',
                      fontWeight: '600',
                      transition: 'color 0.2s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#f59520')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#faa935')}
                  >
                    View all {trips.length} trips
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <User style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: '#d0d0d0' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>
                No trips yet
              </h3>
              <p style={{ color: '#6e7074', marginBottom: '16px', fontSize: '14px' }}>
                Create your first trip to start booking flights and hotels
              </p>
              <Link 
                to="/trips/create"
                className="btn-primary btn-primary--filled"
                style={{ display: 'inline-flex', gap: '8px' }}
              >
                <Plane style={{ width: '16px', height: '16px' }} />
                Plan Your First Trip
              </Link>
            </div>
          )}
        </div>

        {/* Booking Search Modal */}
        {showBookingSearch && selectedTripForBooking && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50
          }}>
            <div style={{
              maxWidth: '80vw',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '12px',
              background: '#fff'
            }}>
              <div style={{
                position: 'sticky',
                top: 0,
                padding: '16px',
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#fff',
                zIndex: 10
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>
                  Book Flight for {selectedTripForBooking.destination}
                </h3>
                <button
                  onClick={() => {
                    setShowBookingSearch(false);
                    setSelectedTripForBooking(null);
                  }}
                  style={{
                    padding: '8px',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#6e7074'
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: '16px' }}>
                <BookingIntegration
                  theme={theme}
                  tripId={selectedTripForBooking.tripId}
                  tripDestination={selectedTripForBooking.destination}
                  tripStartDate={selectedTripForBooking.startDate}
                  tripEndDate={selectedTripForBooking.endDate}
                  onBookingSaved={() => {
                    setShowBookingSearch(false);
                    setSelectedTripForBooking(null);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Route Planning Section */}
      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{
          borderRadius: '12px',
          boxShadow: '0 20px 60px rgba(11, 39, 39, 0.08)',
          padding: '32px',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: '#faa935',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Map className="w-6 h-6" style={{ color: '#fff' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 4px 0' }}>
                  Plan Your Routes
                </h2>
                <p style={{ color: '#6e7074', margin: 0, fontSize: '14px' }}>
                  Create optimal daily routes and find locations on the map
                </p>
              </div>
            </div>
            <Navigation style={{ width: '24px', height: '24px', color: '#4caf50' }} />
          </div>

          {trips.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>
                Plan routes for your trips:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #e0e0e0',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: '#f9f9f9'
                    }}
                    onClick={() => {
                      setSelectedTripForMaps(trip);
                      setShowMapsView(true);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 10px 30px rgba(250, 169, 53, 0.2)';
                      e.currentTarget.style.borderColor = '#faa935';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                      e.currentTarget.style.borderColor = '#e0e0e0';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin style={{ width: '16px', height: '16px', color: '#faa935' }} />
                        <h4 style={{ fontWeight: '700', margin: 0, fontSize: '14px' }}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Map style={{ width: '14px', height: '14px', color: '#6e7074' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#6e7074' }}>
                      <Calendar style={{ width: '12px', height: '12px' }} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <span style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      background: 'rgba(250, 169, 53, 0.15)',
                      color: '#0b2727',
                      marginTop: '8px'
                    }}>
                      Click to plan route
                    </span>
                  </div>
                ))}
              </div>
              
              {trips.length > 3 && (
                <div style={{ textAlign: 'center' }}>
                  <Link 
                    to="/trips"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      color: '#faa935',
                      textDecoration: 'none',
                      fontWeight: '600',
                      transition: 'color 0.2s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#f59520')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#faa935')}
                  >
                    View all {trips.length} trips
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <User style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: '#d0d0d0' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>
                No trips yet
              </h3>
              <p style={{ color: '#6e7074', marginBottom: '16px', fontSize: '14px' }}>
                Create your first trip to start planning routes and exploring maps
              </p>
              <Link 
                to="/trips/create"
                className="btn-primary btn-primary--filled"
                style={{ display: 'inline-flex', gap: '8px' }}
              >
                <Map style={{ width: '16px', height: '16px' }} />
                Plan Your First Trip
              </Link>
            </div>
          )}
        </div>

        {/* Maps View Modal */}
        {showMapsView && selectedTripForMaps && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50
          }}>
            <div style={{
              maxWidth: '95vw',
              width: '100%',
              maxHeight: '95vh',
              overflowY: 'auto',
              borderRadius: '12px',
              background: '#fff'
            }}>
              <div style={{
                position: 'sticky',
                top: 0,
                padding: '16px',
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#fff',
                zIndex: 10
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>
                  Route Planning for {selectedTripForMaps.destination}
                </h3>
                <button
                  onClick={() => {
                    setShowMapsView(false);
                    setSelectedTripForMaps(null);
                  }}
                  style={{
                    padding: '8px',
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#6e7074'
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: '24px' }}>
                <RoutePlanner
                  theme={theme}
                  tripId={selectedTripForMaps.tripId}
                  tripDestination={selectedTripForMaps.destination}
                  tripDestinationCoords={selectedTripForMaps.coordinates}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
