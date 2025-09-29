import React from 'react';

const Dashboard = ({ setCurrentView, theme }) => {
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
        </div>
      </div>
    </div>
  </div>
  );
};

export default Dashboard;