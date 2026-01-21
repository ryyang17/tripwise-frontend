import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Theme } from '../types';
import { Plane, User, Wallet, MapPin, Calendar, Map, Navigation, LogOut, Tag, Briefcase } from 'lucide-react';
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
  const [navOpen, setNavOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Dynamically import gsap and TextPlugin
    Promise.all([
      import('gsap'),
      import('gsap/TextPlugin')
    ]).then(([gsapModule, TextPluginModule]) => {
      const gsap = gsapModule.default || gsapModule.gsap;
      const TextPlugin = TextPluginModule.default || TextPluginModule.TextPlugin;
      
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
          <button
            className="dashboard-nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(prev => !prev)}
          >
            ☰
          </button>
          <div className={`dashboard-nav-links ${navOpen ? 'open' : ''}`}>
            <Link to="/profile" className="dashboard-nav-btn" onClick={() => setNavOpen(false)}>
              <User size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Profile
            </Link>
            <Link to="/trips" className="dashboard-nav-btn">
              <Briefcase size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Trip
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
              onClick={() => { toggleTheme(); setNavOpen(false); }}
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            {currentUser && (
              <button 
                type="button" 
                className="dashboard-nav-btn dashboard-nav-btn--filled" 
                onClick={() => { handleLogout(); setNavOpen(false); }}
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
          {/* Recent Trips */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(250, 169, 53, 0.3)'
              }}>
                <Briefcase size={20} style={{ color: '#fff' }} />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>
                Recent Trips
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {trips.slice(0, 3).map((trip) => (
                <div
                  key={trip.id}
                  className={`dashboard-card ${theme === 'dark' ? 'dashboard-card--dark' : ''}`}
                  style={{
                    padding: '20px 24px',
                    borderRadius: '16px',
                    background: theme === 'dark' ? '#2a3142' : '#fff',
                    border: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)'}`,
                    boxShadow: '0 10px 40px rgba(11, 39, 39, 0.08)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 20px 50px rgba(250, 169, 53, 0.2)';
                    e.currentTarget.style.borderColor = '#faa935';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 40px rgba(11, 39, 39, 0.08)';
                    e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)';
                  }}
                  onClick={() => navigate(`/trips/edit/${trip.tripId || trip.id}`)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <MapPin size={18} style={{ color: '#faa935', flexShrink: 0 }} />
                    <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0, color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                      {trip.destination}
                    </h3>
                  </div>
                  {trip.name && (
                    <p style={{ fontSize: '14px', fontWeight: '500', color: theme === 'dark' ? '#b0b0b0' : '#6e7074', marginBottom: '8px' }}>
                      {trip.name}
                    </p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', fontSize: '14px', marginBottom: '16px' }}>
                    <Calendar size={14} />
                    <span>
                      {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    className="btn-primary btn-primary--filled"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/trips/edit/${trip.tripId || trip.id}`);
                    }}
                    style={{ width: '100%', fontSize: '14px', padding: '10px 24px' }}
                  >
                    View & Edit Trip
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Budget Overview */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(250, 169, 53, 0.3)'
              }}>
                <Wallet size={20} style={{ color: '#fff' }} />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>
                Budget Overview
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {trips.map((trip) => {
                const budget = budgets?.find((b: any) => 
                  (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId)
                );
                return (
                  <div 
                    key={trip.tripId} 
                    className={`dashboard-card ${theme === 'dark' ? 'dashboard-card--dark' : ''}`}
                    style={{
                      padding: '20px 24px',
                      borderRadius: '16px',
                      background: theme === 'dark' ? '#2a3142' : '#fff',
                      border: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)'}`,
                      boxShadow: '0 10px 40px rgba(11, 39, 39, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 20px 50px rgba(250, 169, 53, 0.2)';
                      e.currentTarget.style.borderColor = '#faa935';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 10px 40px rgba(11, 39, 39, 0.08)';
                      e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)';
                    }}
                    onClick={() => budget
                      ? navigate(`/budget/edit/${trip.tripId}/${budget.budgetId}`)
                      : navigate(`/budget/create/${trip.tripId}`)
                    }
                  >
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                        {trip.tripName}
                      </h3>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: budget ? 'rgba(76, 175, 80, 0.1)' : 'rgba(158, 158, 158, 0.1)',
                        marginBottom: '12px'
                      }}>
                        <Wallet size={16} style={{ color: budget ? '#4caf50' : '#9e9e9e' }} />
                        <span style={{ 
                          fontSize: '15px', 
                          fontWeight: '600',
                          color: theme === 'dark' ? '#fff' : '#0b2727'
                        }}>
                          {budget ? `${budget.totalBudget} ${budget.currency}` : 'No budget set'}
                        </span>
                      </div>
                    </div>
                    <button
                      className="btn-primary btn-primary--filled"
                      onClick={(e) => {
                        e.stopPropagation();
                        budget
                          ? navigate(`/budget/edit/${trip.tripId}/${budget.budgetId}`)
                          : navigate(`/budget/create/${trip.tripId}`);
                      }}
                      style={{ width: '100%', fontSize: '14px', padding: '10px 24px' }}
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
      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '0 24px 40px' }}>
        <div style={{
          borderRadius: '16px',
          boxShadow: theme === 'dark' ? '0 20px 60px rgba(0, 0, 0, 0.3)' : '0 20px 60px rgba(11, 39, 39, 0.08)',
          padding: '32px',
          background: theme === 'dark' ? '#2a3142' : '#fff',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(250, 169, 53, 0.4)'
              }}>
                <Plane size={28} style={{ color: '#fff' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: '700', margin: '0 0 6px 0', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                  Find Best Flight Deals
                </h2>
                <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074', margin: 0, fontSize: '14px' }}>
                  Compare prices and find the best flight options for your trips
                </p>
              </div>
            </div>
            <div style={{
              padding: '10px 16px',
              borderRadius: '10px',
              background: 'rgba(76, 175, 80, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Wallet style={{ width: '20px', height: '20px', color: '#4caf50' }} />
              <span style={{ fontSize: '14px', fontWeight: '600', color: theme === 'dark' ? '#81c784' : '#4caf50' }}>
                Save Money
              </span>
            </div>
          </div>

          {trips.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                Book flights for your trips:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      padding: '18px',
                      borderRadius: '14px',
                      border: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0'}`,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: theme === 'dark' ? '#1f2532' : '#f9f9f9'
                    }}
                    onClick={() => {
                      setSelectedTripForBooking(trip);
                      setShowBookingSearch(true);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 35px rgba(250, 169, 53, 0.25)';
                      e.currentTarget.style.borderColor = '#faa935';
                      e.currentTarget.style.background = theme === 'dark' ? '#252d3a' : '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '';
                      e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0';
                      e.currentTarget.style.background = theme === 'dark' ? '#1f2532' : '#f9f9f9';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: 'rgba(250, 169, 53, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <MapPin style={{ width: '18px', height: '18px', color: '#faa935' }} />
                        </div>
                        <h4 style={{ fontWeight: '700', margin: 0, fontSize: '15px', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Plane style={{ width: '16px', height: '16px', color: theme === 'dark' ? '#9ca3af' : '#6e7074' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', marginBottom: '12px' }}>
                      <Calendar style={{ width: '14px', height: '14px' }} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'rgba(250, 169, 53, 0.15)',
                      color: theme === 'dark' ? '#faa935' : '#0b2727',
                      fontWeight: '600',
                      gap: '6px'
                    }}>
                      <Plane style={{ width: '14px', height: '14px' }} />
                      Search Flights
                    </div>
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
            <div style={{ textAlign: 'center', padding: '50px 20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                margin: '0 auto 20px',
                borderRadius: '50%',
                background: 'rgba(250, 169, 53, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Plane style={{ width: '40px', height: '40px', color: '#faa935' }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                No trips yet
              </h3>
              <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074', marginBottom: '20px', fontSize: '14px', lineHeight: '1.6' }}>
                Create your first trip to start booking flights and hotels
              </p>
              <Link 
                to="/trips/create"
                className="btn-primary btn-primary--filled"
                style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}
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
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50,
            backdropFilter: 'blur(4px)'
          }}>
            <div style={{
              maxWidth: '80vw',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '16px',
              background: theme === 'dark' ? '#2a3142' : '#fff',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{
                position: 'sticky',
                top: 0,
                padding: '20px 24px',
                borderBottom: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.2)' : '#e0e0e0'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: theme === 'dark' ? '#2a3142' : '#fff',
                zIndex: 10
              }}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0, color: theme === 'dark' ? '#fff' : '#0b2727' }}>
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
                    color: theme === 'dark' ? '#9ca3af' : '#6e7074',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#faa935')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = theme === 'dark' ? '#9ca3af' : '#6e7074')}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: '24px' }}>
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
          borderRadius: '16px',
          boxShadow: theme === 'dark' ? '0 20px 60px rgba(0, 0, 0, 0.3)' : '0 20px 60px rgba(11, 39, 39, 0.08)',
          padding: '32px',
          background: theme === 'dark' ? '#2a3142' : '#fff',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(250, 169, 53, 0.4)'
              }}>
                <Map size={28} style={{ color: '#fff' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: '700', margin: '0 0 6px 0', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                  Plan Your Routes
                </h2>
                <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074', margin: 0, fontSize: '14px' }}>
                  Create optimal daily routes and find locations on the map
                </p>
              </div>
            </div>
            <div style={{
              padding: '10px 16px',
              borderRadius: '10px',
              background: 'rgba(76, 175, 80, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Navigation style={{ width: '20px', height: '20px', color: '#4caf50' }} />
              <span style={{ fontSize: '14px', fontWeight: '600', color: theme === 'dark' ? '#81c784' : '#4caf50' }}>
                Optimize Routes
              </span>
            </div>
          </div>

          {trips.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                Plan routes for your trips:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      padding: '18px',
                      borderRadius: '14px',
                      border: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0'}`,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: theme === 'dark' ? '#1f2532' : '#f9f9f9'
                    }}
                    onClick={() => {
                      setSelectedTripForMaps(trip);
                      setShowMapsView(true);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 35px rgba(250, 169, 53, 0.25)';
                      e.currentTarget.style.borderColor = '#faa935';
                      e.currentTarget.style.background = theme === 'dark' ? '#252d3a' : '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '';
                      e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0';
                      e.currentTarget.style.background = theme === 'dark' ? '#1f2532' : '#f9f9f9';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: 'rgba(250, 169, 53, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <MapPin style={{ width: '18px', height: '18px', color: '#faa935' }} />
                        </div>
                        <h4 style={{ fontWeight: '700', margin: 0, fontSize: '15px', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Map style={{ width: '16px', height: '16px', color: theme === 'dark' ? '#9ca3af' : '#6e7074' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', marginBottom: '12px' }}>
                      <Calendar style={{ width: '14px', height: '14px' }} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'rgba(250, 169, 53, 0.15)',
                      color: theme === 'dark' ? '#faa935' : '#0b2727',
                      fontWeight: '600',
                      gap: '6px'
                    }}>
                      <Navigation style={{ width: '14px', height: '14px' }} />
                      Plan Route
                    </div>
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
            <div style={{ textAlign: 'center', padding: '50px 20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                margin: '0 auto 20px',
                borderRadius: '50%',
                background: 'rgba(250, 169, 53, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Map style={{ width: '40px', height: '40px', color: '#faa935' }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: theme === 'dark' ? '#fff' : '#0b2727' }}>
                No trips yet
              </h3>
              <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074', marginBottom: '20px', fontSize: '14px', lineHeight: '1.6' }}>
                Create your first trip to start planning routes and exploring maps
              </p>
              <Link 
                to="/trips/create"
                className="btn-primary btn-primary--filled"
                style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}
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
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50,
            backdropFilter: 'blur(4px)'
          }}>
            <div style={{
              maxWidth: '95vw',
              width: '100%',
              maxHeight: '95vh',
              overflowY: 'auto',
              borderRadius: '16px',
              background: theme === 'dark' ? '#2a3142' : '#fff',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{
                position: 'sticky',
                top: 0,
                padding: '20px 24px',
                borderBottom: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.2)' : '#e0e0e0'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: theme === 'dark' ? '#2a3142' : '#fff',
                zIndex: 10
              }}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0, color: theme === 'dark' ? '#fff' : '#0b2727' }}>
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
                    color: theme === 'dark' ? '#9ca3af' : '#6e7074',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#faa935')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = theme === 'dark' ? '#9ca3af' : '#6e7074')}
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
