import React from 'react';
import BudgetManager from './BudgetManager';
import HealthCheck from "./APICheck";



interface DashboardProps {
  setCurrentView: (view: string) => void;
  theme: 'dark' | 'light';
  trips: Array<any>;
  budgets: any;
  setBudgets: (budgets: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setCurrentView, theme, trips, budgets, setBudgets }) => {
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
    : 'bg-gradient-to-br from-white via-gray-100 to-white text-black';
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
        
         {/* Hier voegen we HealthCheck toe */}
        <HealthCheck />

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => setCurrentView('trips')}
            className={`px-8 py-4 border-2 rounded-lg font-medium transition-all duration-300 ${theme === 'dark' ? 'bg-transparent border-gray-400 text-gray-300 hover:bg-gray-700 hover:border-gray-300' : 'bg-transparent border-gray-400 text-gray-700 hover:bg-gray-200 hover:border-gray-600'}`}
          >
            View My Trips
          </button>
          <button
            onClick={() => setCurrentView('create')}
            className={`px-8 py-4 rounded-lg font-medium shadow-lg transition-all duration-300 ${theme === 'dark' ? 'bg-black text-white hover:bg-gray-900' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            Start Planning
          </button>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => setCurrentView('profile')}
            className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            My Profile
          </button>
          <button
            onClick={() => setCurrentView('create')}
            className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Plan a Trip
          </button>
          <button
            onClick={() => setCurrentView('trips')}
            className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Itineraries
          </button>
          <button
            onClick={() => setCurrentView('budgetOverview')}
            className={`px-6 py-3 rounded-lg transition-all duration-300 ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            Budget Overview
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
                className={`p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                } shadow-lg`}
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
          {trips[0] && (
            <BudgetManager
              trips={[trips[0]]}
              theme={theme}
              budgets={budgets}
              setCurrentView={setCurrentView}
              currentView="dashboard"
            />
            
          )}
        </div>
      </div>
    </div>
  </div>
  );
};

export default Dashboard;