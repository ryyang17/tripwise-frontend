import React from 'react';

const Dashboard = ({ setCurrentView }) => (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
    {/* Hero Section */}
    <div className="relative overflow-hidden bg-gradient-to-r from-slate-800 to-slate-700 py-24 px-6">
      <div className="absolute inset-0 bg-black opacity-50"></div>
      <div className="relative max-w-4xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
          Welcome to Your Trip Planner
        </h1>
        <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
          Manage your trips effortlessly and stay within budget.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => setCurrentView('trips')}
            className="px-8 py-4 bg-transparent border-2 border-gray-400 text-gray-300 rounded-lg hover:bg-gray-700 hover:border-gray-300 transition-all duration-300 font-medium"
          >
            View My Trips
          </button>
          <button
            onClick={() => setCurrentView('create')}
            className="px-8 py-4 bg-black text-white rounded-lg hover:bg-gray-900 transition-all duration-300 font-medium shadow-lg"
          >
            Start Planning
          </button>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => setCurrentView('profile')}
            className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-all duration-300"
          >
            My Profile
          </button>
          <button
            onClick={() => setCurrentView('create')}
            className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-all duration-300"
          >
            Plan a Trip
          </button>
          <button
            onClick={() => setCurrentView('trips')}
            className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-all duration-300"
          >
            Itineraries
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default Dashboard;