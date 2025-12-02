import React from "react";
import { MapPin, Calendar, Plane, Car, Bus, Train, Download } from "lucide-react";
import { Trip, isTripActive } from "../../types";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PDFExportService } from "../../services/pdfExportService";
import { getActivities } from "../../services/apiItinerary";
import { getExpenses } from "../../services/apiExpense";
import { getBudget } from "../../services/apiBudget";
import { useCurrency } from "../../hooks/useCurrency";

interface TripsListProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  selectedTrip: Trip | null;
  setSelectedTrip: React.Dispatch<React.SetStateAction<Trip | null>>;
  theme: 'dark' | 'light';
}

const TripsList: React.FC<TripsListProps> = ({ trips, selectedTrip, setSelectedTrip, theme }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { preferredCurrency } = useCurrency();
  const [filter, setFilter] = React.useState<'all' | 'active' | 'inactive'>('all');
  const transportationOptions = [
    { value: "plane", label: "Plane", icon: Plane },
    { value: "car", label: "Car", icon: Car },
    { value: "bus", label: "Bus", icon: Bus },
    { value: "train", label: "Train", icon: Train },
  ];

  const handleExportTripToPDF = async (trip: Trip) => {
    try {
      // Show loading state
      const exportButton = document.querySelector(`[data-trip-id="${trip.tripId}"] .export-btn`) as HTMLButtonElement;
      if (exportButton) {
        exportButton.textContent = 'Exporting...';
        exportButton.disabled = true;
      }

      // Fetch all related data
      const [activitiesData, expensesData, budgetData] = await Promise.allSettled([
        getActivities(trip.tripId),
        getExpenses(trip.tripId),
        getBudget(trip.tripId)
      ]);

      const activities = activitiesData.status === 'fulfilled' ? activitiesData.value : undefined;
      const expenses = expensesData.status === 'fulfilled' ? expensesData.value : undefined;
      const budget = budgetData.status === 'fulfilled' ? budgetData.value || undefined : undefined;

      // Export to PDF with all data
      await PDFExportService.exportTripToPDF(trip, activities, expenses, budget, preferredCurrency);
      
      // Reset button state
      if (exportButton) {
        exportButton.textContent = 'Export PDF';
        exportButton.disabled = false;
      }
    } catch (error) {
      console.error('Error exporting trip to PDF:', error);
      alert('Failed to export trip to PDF. Please try again.');
      
      // Reset button state on error
      const exportButton = document.querySelector(`[data-trip-id="${trip.tripId}"] .export-btn`) as HTMLButtonElement;
      if (exportButton) {
        exportButton.textContent = 'Export PDF';
        exportButton.disabled = false;
      }
    }
  };

  const bgClass = theme === "dark" ? "bg-slate-900" : "bg-gray-50";
  const textClass = theme === "dark" ? "text-white" : "text-gray-900";
  const cardClass = theme === "dark" ? "bg-slate-800" : "bg-white";
  const subtextClass = theme === "dark" ? "text-gray-300" : "text-gray-600";

  // Filter trips based on active/inactive status
  const filteredTrips = trips.filter(trip => {
    if (filter === 'active') return isTripActive(trip.endDate);
    if (filter === 'inactive') return !isTripActive(trip.endDate);
    return true; // 'all'
  });

  return (
    <div className={`min-h-screen py-8 px-4 ${bgClass} ${textClass}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/dashboard/${userId}`)}
              className={`px-4 py-2 rounded-lg ${
                theme === "dark"
                  ? "bg-slate-700 text-white hover:bg-slate-600"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              ← Back to Dashboard
            </button>
            <h2 className="text-2xl font-bold">Your Trips</h2>
          </div>
          <button
            onClick={() => navigate(`/trips/create/${userId}`)}
            className={`px-4 py-2 rounded-lg ${
              theme === "dark"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-blue-500 text-white hover:bg-blue-600"
            }`}
          >
            Create New Trip
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All ({trips.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'active'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Active ({trips.filter(t => isTripActive(t.endDate)).length})
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'inactive'
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Inactive ({trips.filter(t => !isTripActive(t.endDate)).length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.length === 0 ? (
            <div className={`col-span-full text-center py-12 rounded-xl ${cardClass} shadow-lg`}>
              <MapPin className={`mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} size={48} />
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {filter === 'active' 
                  ? 'No active trips found' 
                  : filter === 'inactive'
                  ? 'No inactive trips found'
                  : 'No trips found'}
              </p>
              <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {filter === 'all' 
                  ? 'Create your first trip to start planning your adventure'
                  : `You have no ${filter} trips at the moment`}
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => navigate(`/trips/create/${userId}`)}
                  className={`mt-4 px-6 py-3 rounded-lg font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  Create Trip
                </button>
              )}
            </div>
          ) : (
            filteredTrips.map((trip) => (
            <div
              key={trip.tripId}
              data-trip-id={trip.tripId}
              className={`${cardClass} rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow`}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold">{trip.tripName}</h3>
                  <div className={`px-3 py-1 rounded-full text-sm ${
                    isTripActive(trip.endDate)
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {isTripActive(trip.endDate) ? "Active" : "Inactive"}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className={subtextClass}>{trip.destination}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className={subtextClass}>
                      {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                    </span>
                  </div>

                  {trip.transportation && (
                    <div className="flex items-center gap-2">
                      {(() => {
                        const option = transportationOptions.find(opt => opt.value === trip.transportation);
                        const Icon = option?.icon || Plane;
                        return <Icon className="w-5 h-5 text-gray-400" />;
                      })()}
                      <span className={subtextClass}>
                        {transportationOptions.find(opt => opt.value === trip.transportation)?.label || "Transportation"}
                      </span>
                    </div>
                  )}

                  {trip.description && (
                    <p className={`mt-3 ${subtextClass}`}>
                      {trip.description.length > 100
                        ? `${trip.description.substring(0, 100)}...`
                        : trip.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex gap-2 flex-wrap">
                  <button
                    onClick={() => {
                      setSelectedTrip(trip);
                      navigate(`/trips/edit/${trip.tripId}/${userId}`);
                    }}
                    className={`flex-1 px-4 py-2 rounded-lg ${theme === "dark" ? "bg-slate-700 text-white hover:bg-slate-600" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => navigate(`/itinerary/${trip.tripId}/${userId}`)}
                    className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${theme === "dark" ? "bg-yellow-600 text-white hover:bg-yellow-700" : "bg-yellow-500 text-white hover:bg-yellow-600"}`}
                  >
                    <span><svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" /></svg></span>
                    Activities
                  </button>
                  <button
                    onClick={() => navigate(`/expenses/${trip.tripId}/${userId}`)}
                    className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${theme === "dark" ? "bg-green-600 text-white hover:bg-green-700" : "bg-green-500 text-white hover:bg-green-600"}`}
                  >
                    <span><svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></span>
                    Expenses
                  </button>
                  <button
                    onClick={() => handleExportTripToPDF(trip)}
                    className={`export-btn flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${theme === "dark" ? "bg-purple-600 text-white hover:bg-purple-700" : "bg-purple-500 text-white hover:bg-purple-600"}`}
                  >
                    <Download className="w-4 h-4" />
                    Export PDF
                  </button>
                </div>
              </div>
            </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TripsList;