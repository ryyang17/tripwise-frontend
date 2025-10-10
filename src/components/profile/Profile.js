import React from 'react';
import { User, LogOut, Edit3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = ({ user, trips, theme }) => {
  const bgClass = theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-black';
  const navigate = useNavigate();
  return (
    <div className={`min-h-screen py-12 px-6 ${bgClass}`}>
      <div className="max-w-4xl mx-auto">
        <div className={`rounded-2xl shadow-lg overflow-hidden ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-black'}`}>
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-gray-600" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">{user.name}</h2>
                  <p className="text-gray-600 mt-2">{user.bio}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
                <button className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Total Trips</h3>
                <p className="text-3xl font-bold text-blue-700">{trips.length}</p>
              </div>
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-green-900 mb-2">Countries Visited</h3>
                <p className="text-3xl font-bold text-green-700">
                  {new Set(trips.flatMap(trip => trip.destinations)).size}
                </p>
              </div>
              <div className="bg-purple-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-purple-900 mb-2">Upcoming Trips</h3>
                <p className="text-3xl font-bold text-purple-700">
                  {trips.filter(trip => new Date(trip.startDate) > new Date()).length}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;