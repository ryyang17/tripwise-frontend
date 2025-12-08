import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Theme } from '../types';
import { Plane, Building2, MapPin, Calendar, TrendingDown, Map, Navigation, LogOut } from 'lucide-react';
import BookingIntegration from './bookings/BookingIntegration';
import RoutePlanner from './maps/RoutePlanner';
import Logo from '../Logo.png';
import { getCurrentUser } from '../services/authService';

interface DashboardProps {
  theme: Theme;
  trips: Array<any>;
  budgets: any;
  toggleTheme: () => void;
  userId: number;
}

const Dashboard: React.FC<DashboardProps> = ({ theme, trips, budgets, toggleTheme, userId }) => {
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
    : 'bg-gradient-to-br from-white via-gray-100 to-white text-black';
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
    <div className={`min-h-screen ${bgClass}`}>
      {/* Hero Section */}
      <div className={`relative overflow-hidden py-24 px-6 ${theme === 'dark' ? 'bg-gradient-to-r from-slate-800 to-slate-700' : 'bg-gradient-to-r from-gray-100 to-white'}`}>
        <div className="relative max-w-6xl mx-auto">
          <div className="flex items-center justify-center lg:justify-between gap-12">
            {/* Logo */}
            <div className="hidden lg:flex items-center justify-center">
              <img
                src={Logo}
                alt="Tripwise Logo"
                className={`w-32 h-32 rounded-2xl shadow-2xl object-cover border-4 transition-transform hover:scale-105 ${theme === 'dark' ? 'border-slate-600 bg-slate-800' : 'border-gray-300 bg-white'}`}
                style={{ aspectRatio: '1/1' }}
              />
            </div>
            
            {/* Content */}
            <div className="flex-1 text-center lg:text-left">
              {/* Mobile Logo */}
              <img
                src={Logo}
                alt="Tripwise Logo"
                className={`lg:hidden mx-auto mb-8 w-24 h-24 rounded-2xl shadow-xl object-cover border-4 ${theme === 'dark' ? 'border-slate-600 bg-slate-800' : 'border-gray-300 bg-white'}`}
                style={{ aspectRatio: '1/1' }}
              />
              
              <h1
                ref={titleRef}
                className={`text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                style={{ minHeight: '2em' }}
              >
                Welcome to Your Trip Planner
              </h1>
              <p className={`text-lg md:text-xl mb-12 max-w-2xl mx-auto lg:mx-0 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Manage your trips effortlessly and stay within budget.
              </p>
              {/* <HealthCheck /> removed for production */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
                <Link to={`/trips`} className={`px-8 py-4 border-2 rounded-lg font-medium transition-all duration-300 ${theme === 'dark' ? 'bg-transparent border-gray-400 text-gray-300 hover:bg-gray-700 hover:border-gray-300' : 'bg-transparent border-gray-400 text-gray-700 hover:bg-gray-200 hover:border-gray-600'}`}>View My Trips</Link>
                <Link to={`/trips/create`} className={`px-8 py-4 rounded-lg font-medium shadow-lg transition-all duration-300 ${theme === 'dark' ? 'bg-black text-white hover:bg-gray-900' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>Plan a Trip</Link>
              </div>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Link to={`/profile`} className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>My Profile</Link>
                <Link to={`/budget/overview`} className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Budget Overview</Link>
                <Link to={`/categories`} className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Expense Categories</Link>
                <button onClick={toggleTheme} className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                  {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
                {currentUser && (
                  <button onClick={handleLogout} className={`px-6 py-3 rounded-lg transition-all duration-300 flex items-center gap-2 ${theme === 'dark' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                    <LogOut size={16} />
                    Uitloggen
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Recent Trips and Budgets Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Trips */}
          <div>
            <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Recent Trips
            </h2>
            <div className="space-y-4">
              {trips.slice(0, 3).map((trip) => (
                <div
                  key={trip.id}
                  className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}
                >
                  <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {trip.destination}
                    {trip.name && (
                      <span className={`ml-2 text-base font-normal ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        {trip.name}
                      </span>
                    )}
                  </h3>
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                    <button
                      className={`mt-3 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${theme === 'dark' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                      onClick={() => navigate(`/trips/edit/${trip.tripId || trip.id}`)}
                    >
                      Edit Trip
                    </button>
                </div>
              ))}
            </div>
          </div>
          {/* Budget Overview */}
            
          <div>
            <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Budget Overview
            </h2>
            <div className="space-y-4">
              {trips.map((trip) => {
                const budget = budgets?.find((b: any) => 
                  (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId)
                );
                return (
                  <div key={trip.tripId} className={`p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
                    <div>
                      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{trip.tripName}</h3>
                      <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Budget: {budget ? `${budget.totalBudget} ${budget.currency}` : 'No budget'}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                        onClick={() => budget
                          ? navigate(`/budget/edit/${trip.tripId}/${budget.budgetId}`)
                          : navigate(`/budget/create/${trip.tripId}`)
                        }
                      >
                        {budget ? 'Edit Budget' : 'Create Budget'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Booking Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className={`rounded-xl shadow-lg p-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500'}`}>
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Find Best Flight Deals
                </h2>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Compare prices and find the best flight options for your trips
                </p>
              </div>
            </div>
            <TrendingDown className={`w-8 h-8 ${theme === 'dark' ? 'text-green-400' : 'text-green-500'}`} />
          </div>

          {trips.length > 0 ? (
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Book flights for your trips:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 hover:shadow-md ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 hover:bg-slate-600' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      setSelectedTripForBooking(trip);
                      setShowBookingSearch(true);
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}`} />
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Plane className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className={`w-3 h-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        theme === 'dark' 
                          ? 'bg-blue-600 text-blue-100' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        Click to search flights
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {trips.length > 3 && (
                <div className="text-center">
                  <Link 
                    to={`/trips`}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      theme === 'dark' 
                        ? 'text-blue-400 hover:text-blue-300' 
                        : 'text-blue-600 hover:text-blue-700'
                    }`}
                  >
                    View all {trips.length} trips
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className={`w-16 h-16 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                No trips yet
              </h3>
              <p className={`mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Create your first trip to start booking flights and hotels
              </p>
              <Link 
                to={`/trips/create`}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  theme === 'dark' 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                <Plane className="w-4 h-4" />
                Plan Your First Trip
              </Link>
            </div>
          )}
        </div>

        {/* Booking Search Modal */}
        {showBookingSearch && selectedTripForBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-xl ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-white'
            }`}>
              <div className="sticky top-0 p-4 border-b flex items-center justify-between bg-inherit">
                <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Book Flight for {selectedTripForBooking.destination}
                </h3>
                <button
                  onClick={() => {
                    setShowBookingSearch(false);
                    setSelectedTripForBooking(null);
                  }}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-slate-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  ✕
                </button>
              </div>
              <div className="p-4">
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className={`rounded-xl shadow-lg p-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-green-600' : 'bg-green-500'}`}>
                <Map className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Plan Your Routes
                </h2>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Create optimal daily routes and find locations on the map
                </p>
              </div>
            </div>
            <Navigation className={`w-8 h-8 ${theme === 'dark' ? 'text-green-400' : 'text-green-500'}`} />
          </div>

          {trips.length > 0 ? (
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Plan routes for your trips:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 hover:shadow-md ${
                      theme === 'dark' 
                        ? 'bg-slate-700 border-slate-600 hover:bg-slate-600' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      setSelectedTripForMaps(trip);
                      setShowMapsView(true);
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${theme === 'dark' ? 'text-green-400' : 'text-green-500'}`} />
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {trip.destination}
                        </h4>
                      </div>
                      <Map className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className={`w-3 h-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        theme === 'dark' 
                          ? 'bg-green-600 text-green-100' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        Click to plan route
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {trips.length > 3 && (
                <div className="text-center">
                  <Link 
                    to={`/trips`}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      theme === 'dark' 
                        ? 'text-green-400 hover:text-green-300' 
                        : 'text-green-600 hover:text-green-700'
                    }`}
                  >
                    View all {trips.length} trips
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className={`w-16 h-16 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                No trips yet
              </h3>
              <p className={`mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Create your first trip to start planning routes and exploring maps
              </p>
              <Link 
                to={`/trips/create`}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  theme === 'dark' 
                    ? 'bg-green-600 text-white hover:bg-green-700' 
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                <Map className="w-4 h-4" />
                Plan Your First Trip
              </Link>
            </div>
          )}
        </div>

        {/* Maps View Modal */}
        {showMapsView && selectedTripForMaps && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`max-w-7xl w-full max-h-[95vh] overflow-y-auto rounded-xl ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-white'
            }`}>
              <div className="sticky top-0 p-4 border-b flex items-center justify-between bg-inherit z-10">
                <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Route Planning for {selectedTripForMaps.destination}
                </h3>
                <button
                  onClick={() => {
                    setShowMapsView(false);
                    setSelectedTripForMaps(null);
                  }}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-slate-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  ✕
                </button>
              </div>
              <div className="p-6">
                <RoutePlanner
                  theme={theme}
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
