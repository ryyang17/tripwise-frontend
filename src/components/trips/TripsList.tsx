import React from "react";
import { MapPin, Calendar, Plane, Car, Bus, Train, Download } from "lucide-react";
import { Trip, isTripActive } from "../../types";
import { useNavigate } from 'react-router-dom';
import { PDFExportService } from "../../services/pdfExportService";
import { getActivities } from "../../services/apiItinerary";
import { getExpenses } from "../../services/apiExpense";
import { getBudget } from "../../services/apiBudget";
import { useCurrency } from "../../hooks/useCurrency";
import '../LoggedPages.css';

interface TripsListProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  selectedTrip: Trip | null;
  setSelectedTrip: React.Dispatch<React.SetStateAction<Trip | null>>;
  theme: 'dark' | 'light';
}

const TripsList: React.FC<TripsListProps> = ({ trips, selectedTrip, setSelectedTrip, theme }) => {
  const navigate = useNavigate();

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
  // Filter trips based on the selected filter
  const filteredTrips = trips.filter((trip) => {
    if (filter === 'active') return isTripActive(trip.endDate);
    if (filter === 'inactive') return !isTripActive(trip.endDate);
    return true; // 'all'
  });

  return (
    <div className={`trips-page ${theme === 'dark' ? 'trips-page--dark' : ''}`}>
      <div className="trips-header">
        <div className="trips-header-gradient" />
        <div className="trips-header-accent" />
        
        <div className="trips-container">
          <h1 className="trips-title">Your Trips</h1>
          <p className="trips-subtitle">Manage and organize all your adventures in one place</p>
          <button
            onClick={() => navigate("/trips/create")}
            className="btn-primary btn-primary--filled"
            style={{ marginTop: '16px' }}
          >
            <Plane size={18} style={{ marginRight: '8px', display: 'inline-block' }} />
            Create New Trip
          </button>
        </div>
      </div>

      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '80px 24px' }}>
        {/* Filter Tabs */}
        <div className="trips-filter">
          <button
            onClick={() => setFilter('all')}
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          >
            All Trips ({trips.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          >
            Active ({trips.filter(t => isTripActive(t.endDate)).length})
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`filter-btn ${filter === 'inactive' ? 'active' : ''}`}
          >
            Inactive ({trips.filter(t => !isTripActive(t.endDate)).length})
          </button>
        </div>

        {filteredTrips.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            borderRadius: '12px',
            background: '#fff',
            border: '1px solid rgba(250, 169, 53, 0.2)',
            boxShadow: '0 10px 40px rgba(11, 39, 39, 0.08)'
          }}>
            <MapPin style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: '#d0d0d0' }} />
            <p style={{ fontSize: '16px', color: '#6e7074', marginBottom: '8px' }}>
              {filter === 'active' 
                ? 'No active trips found' 
                : filter === 'inactive'
                ? 'No inactive trips found'
                : 'No trips found'}
            </p>
            <p style={{ fontSize: '14px', color: '#6e7074', marginBottom: '16px' }}>
              {filter === 'all' 
                ? 'Create your first trip to start planning your adventure'
                : `You have no ${filter} trips at the moment`}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => navigate("/trips/create")}
                className="btn-primary btn-primary--filled"
              >
                Create Trip
              </button>
            )}
          </div>
        ) : (
          <div className="trips-grid">
            {filteredTrips.map((trip) => (
              <div
                key={trip.tripId}
                data-trip-id={trip.tripId}
                className="trip-card"
              >
                <div className="trip-card-header">
                  {trip.destination.substring(0, 2).toUpperCase()}
                </div>
                
                <div className="trip-card-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <h3 className="trip-card-title">{trip.tripName}</h3>
                    <span className={`badge ${
                      isTripActive(trip.endDate) ? 'badge--active' : 'badge--inactive'
                    }`}>
                      {isTripActive(trip.endDate) ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="trip-card-meta">
                    <div className="trip-card-meta-item">
                      <MapPin size={16} />
                      <span>{trip.destination}</span>
                    </div>

                    <div className="trip-card-meta-item">
                      <Calendar size={16} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    {trip.transportation && (
                      <div className="trip-card-meta-item">
                        {(() => {
                          const option = transportationOptions.find(opt => opt.value === trip.transportation);
                          const Icon = option?.icon || Plane;
                          return <Icon size={16} />;
                        })()}
                        <span>
                          {transportationOptions.find(opt => opt.value === trip.transportation)?.label || "Transportation"}
                        </span>
                      </div>
                    )}
                  </div>

                  {trip.description && (
                    <p style={{ color: '#6e7074', fontSize: '14px', marginTop: '12px' }}>
                      {trip.description.length > 100
                        ? `${trip.description.substring(0, 100)}...`
                        : trip.description}
                    </p>
                  )}

                  <div className="trip-card-actions">
                    <button
                      onClick={() => {
                        setSelectedTrip(trip);
                        navigate(`/trips/edit/${trip.tripId}`);
                      }}
                      className="trip-card-btn trip-card-btn--edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => navigate(`/itinerary/${trip.tripId}`)}
                      style={{
                        flex: 1,
                        padding: '10px 16px',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '500',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: 'rgba(76, 175, 80, 0.15)',
                        color: '#0b2727',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#4caf50';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(76, 175, 80, 0.15)';
                        e.currentTarget.style.color = '#0b2727';
                      }}
                    >
                      Activities
                    </button>
                  </div>

                  <div className="trip-card-actions">
                    <button
                      onClick={() => navigate(`/expenses/${trip.tripId}`)}
                      style={{
                        flex: 1,
                        padding: '10px 16px',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '500',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: 'rgba(244, 67, 54, 0.15)',
                        color: '#0b2727',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f44336';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(244, 67, 54, 0.15)';
                        e.currentTarget.style.color = '#0b2727';
                      }}
                    >
                      Expenses
                    </button>
                    <button
                      onClick={() => handleExportTripToPDF(trip)}
                      className="export-btn trip-card-btn"
                      style={{
                        flex: 1,
                        padding: '10px 16px',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '500',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: 'rgba(156, 39, 176, 0.15)',
                        color: '#0b2727',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#9c27b0';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(156, 39, 176, 0.15)';
                        e.currentTarget.style.color = '#0b2727';
                      }}
                    >
                      <Download size={14} style={{ display: 'inline', marginRight: '4px' }} />
                      Export
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TripsList;