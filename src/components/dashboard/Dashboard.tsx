import React from 'react';
//import BudgetManager from '../budget/BudgetManager';
import HealthCheck from "../common/APICheck";
import { useNavigate, Link } from 'react-router-dom';

interface DashboardProps {
  theme: 'dark' | 'light';
  trips: Array<any>;
  budgets: any;
  setBudgets: (budgets: any) => void;
  toggleTheme: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ theme, trips, budgets, setBudgets, toggleTheme }) => {
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
    : 'bg-gradient-to-br from-white via-gray-100 to-white text-black';
  const navigate = useNavigate();
  return (
    <div className={`min-h-screen ${bgClass}`}>
      {/* Hero Section */}
      <div className={`relative overflow-hidden py-24 px-6 ${theme === 'dark' ? 'bg-gradient-to-r from-slate-800 to-slate-700' : 'bg-gradient-to-r from-gray-100 to-white'}`}>
        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className={`text-5xl md:text-6xl font-bold mb-6 tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Welcome to Your Trip Planner
          </h1>
          <p className={`text-xl mb-12 max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Manage your trips effortlessly and stay within budget.
          </p>
          <HealthCheck />
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/trips" className={`px-8 py-4 border-2 rounded-lg font-medium transition-all duration-300 ${theme === 'dark' ? 'bg-transparent border-gray-400 text-gray-300 hover:bg-gray-700 hover:border-gray-300' : 'bg-transparent border-gray-400 text-gray-700 hover:bg-gray-200 hover:border-gray-600'}`}>View My Trips</Link>
            <Link to="/trips/create" className={`px-8 py-4 rounded-lg font-medium shadow-lg transition-all duration-300 ${theme === 'dark' ? 'bg-black text-white hover:bg-gray-900' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>Start Planning</Link>
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/profile" className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>My Profile</Link>
            <Link to="/trips/create" className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Plan a Trip</Link>
            <Link to="/trips" className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Itineraries</Link>
            <Link to="/budget" className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Budget Overview</Link>
            <Link to="/categories" className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Expense Categories</Link>
            <button onClick={toggleTheme} className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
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
    </div>
  );
};

export default Dashboard;