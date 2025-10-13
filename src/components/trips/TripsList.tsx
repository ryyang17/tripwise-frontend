import React from "react";
import { MapPin, Calendar, Plane, Car, Bus, Train, Euro } from "lucide-react";
import { Trip } from "../../types";
import { useNavigate } from 'react-router-dom';

interface BudgetCategory { spent: number; }
interface Budget { budgetId: number; tripId: number; totalBudget: number; currency: string; categories?: BudgetCategory[]; }

interface TripsListProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  selectedTrip: Trip | null;
  setSelectedTrip: React.Dispatch<React.SetStateAction<Trip | null>>;
  theme: 'dark' | 'light';
  budgets?: Budget[];
}

const TripsList: React.FC<TripsListProps> = ({ trips, selectedTrip, setSelectedTrip, budgets, theme }) => {
  const navigate = useNavigate();
  const transportationOptions = [
    { value: "plane", label: "Plane", icon: Plane },
    { value: "car", label: "Car", icon: Car },
    { value: "bus", label: "Bus", icon: Bus },
    { value: "train", label: "Train", icon: Train },
  ];

  const bgClass = theme === "dark" ? "bg-slate-900" : "bg-gray-50";
  const textClass = theme === "dark" ? "text-white" : "text-gray-900";
  const cardClass = theme === "dark" ? "bg-slate-800" : "bg-white";
  const subtextClass = theme === "dark" ? "text-gray-300" : "text-gray-600";

  return (
    <div className={`min-h-screen py-8 px-4 ${bgClass} ${textClass}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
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
            onClick={() => navigate("/trips/create")}
            className={`px-4 py-2 rounded-lg ${
              theme === "dark"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-blue-500 text-white hover:bg-blue-600"
            }`}
          >
            Create New Trip
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => {
            const tripBudget = budgets?.find((b) => b.tripId === trip.tripId);
            const totalSpent = tripBudget?.categories?.reduce((sum, cat) => sum + cat.spent, 0) || 0;

            return (
              <div
                key={trip.tripId}
                className={`${cardClass} rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold">{trip.tripName}</h3>
                    <div className={`px-3 py-1 rounded-full text-sm ${
                      trip.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {trip.isActive ? "Active" : "Inactive"}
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

                    {tripBudget && (
                      <div className="flex items-center gap-2">
                        <Euro className="w-5 h-5 text-gray-400" />
                        <span className={subtextClass}>
                          {totalSpent} / {tripBudget.totalBudget} {tripBudget.currency}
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
                        navigate(`/trips/edit/${trip.tripId}`);
                      }}
                      className={`flex-1 px-4 py-2 rounded-lg ${theme === "dark" ? "bg-slate-700 text-white hover:bg-slate-600" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => navigate(`/itinerary/${trip.tripId}`)}
                      className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${theme === "dark" ? "bg-yellow-600 text-white hover:bg-yellow-700" : "bg-yellow-500 text-white hover:bg-yellow-600"}`}
                    >
                      <span><svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" /></svg></span>
                      Activities
                    </button>
                    <button
                      onClick={() => tripBudget
                        ? navigate(`/budget/edit/${trip.tripId}/${tripBudget.budgetId}`)
                        : navigate(`/budget/create/${trip.tripId}`)
                      }
                      className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${theme === "dark" ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-blue-500 text-white hover:bg-blue-600"}`}
                    >
                      <Euro className="w-5 h-5 inline" />
                      {tripBudget ? "Budget bewerken" : "Budget toevoegen"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TripsList;