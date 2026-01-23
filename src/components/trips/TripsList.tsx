import React from "react";
import { MapPin, Calendar, Plane, Car, Bus, Train, Download, ArrowLeft } from "lucide-react";
import { Trip, isTripActive } from "../../types";
import { useNavigate } from 'react-router-dom';
import { PDFExportService } from "../../services/pdfExportService";
import { getActivities } from "../../services/apiItinerary";
import { getExpenses } from "../../services/apiExpense";
import { getBudget } from "../../services/apiBudget";
import { getTripParticipants } from "../../services/apiTripParticipant";
import { useCurrency } from "../../hooks/useCurrency";
import '../LoggedPages.css';

interface TripsListProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  selectedTrip: Trip | null;
  setSelectedTrip: React.Dispatch<React.SetStateAction<Trip | null>>;
  theme: 'dark' | 'light';
  fetchTrips?: () => Promise<void>;
}

const TripsList: React.FC<TripsListProps> = ({ trips, selectedTrip, setSelectedTrip, theme, fetchTrips }) => {
  const navigate = useNavigate();
  const hasFetchedRef = React.useRef(false);

  const { preferredCurrency } = useCurrency();
  const [filter, setFilter] = React.useState<'all' | 'active' | 'inactive'>('all');
  const [transportationFilter, setTransportationFilter] = React.useState<string>('all');
  const [dateFilter, setDateFilter] = React.useState<'all' | 'upcoming' | 'past' | 'current'>('all');
  
  // Fetch trips on component mount to ensure we have the latest data
  React.useEffect(() => {
    if (fetchTrips && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchTrips();
    }
  }, [fetchTrips]);
  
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
      const [activitiesData, expensesData, budgetData, participantsData] = await Promise.allSettled([
        getActivities(trip.tripId),
        getExpenses(trip.tripId),
        getBudget(trip.tripId),
        getTripParticipants(trip.tripId)
      ]);

      const activities = activitiesData.status === 'fulfilled' ? activitiesData.value : undefined;
      const expenses = expensesData.status === 'fulfilled' ? expensesData.value : undefined;
      const budget = budgetData.status === 'fulfilled' ? budgetData.value || undefined : undefined;
      const participants = participantsData.status === 'fulfilled' ? participantsData.value || undefined : undefined;

      // Export to PDF with all data (including participants for shared expenses)
      await PDFExportService.exportTripToPDF(trip, activities, expenses, budget, preferredCurrency, participants);
      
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
  // Filter trips based on the selected filters
  const filteredTrips = trips.filter((trip) => {
    // Active/Inactive filter
    if (filter === 'active' && !isTripActive(trip.endDate)) return false;
    if (filter === 'inactive' && isTripActive(trip.endDate)) return false;
    
    // Transportation filter
    if (transportationFilter !== 'all' && trip.transportation !== transportationFilter) return false;
    
    // Date filter
    const now = new Date();
    const startDate = new Date(trip.startDate);
    const endDate = new Date(trip.endDate);
    
    if (dateFilter === 'upcoming' && startDate <= now) return false;
    if (dateFilter === 'past' && endDate >= now) return false;
    if (dateFilter === 'current' && (startDate > now || endDate < now)) return false;
    
    return true;
  });

  return (
    <div className={`trips-page ${theme === 'dark' ? 'trips-page--dark' : ''}`}>
      <div className="trips-header">
        <div className="trips-header-gradient" />
        <div className="trips-header-accent" />
        
        <div className="trips-container">
          <h1 className="trips-title">Your Trips</h1>
          <p className="trips-subtitle">Manage and organize all your adventures in one place</p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate("/dashboard")}
              className="btn-primary btn-primary--outline"
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '8px',
                background: theme === 'dark' ? 'transparent' : 'transparent',
                color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
                borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
                e.currentTarget.style.borderColor = '#faa935';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
              }}
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>
            <button
              onClick={() => navigate("/trips/create")}
              className="btn-primary btn-primary--filled"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Plane size={18} />
              Create New Trip
            </button>
          </div>
        </div>
      </div>

      <div style={{ width: 'min(1200px, 95%)', margin: '0 auto', padding: '80px 24px' }}>
        {/* Status Filter */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</h3>
          <div className="trips-filter">
            <button
              onClick={() => setFilter('all')}
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              style={{
                background: filter === 'all' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: filter === 'all' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: filter === 'all' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              All Trips ({trips.length})
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
              style={{
                background: filter === 'active' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: filter === 'active' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: filter === 'active' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              Active ({trips.filter(t => isTripActive(t.endDate)).length})
            </button>
            <button
              onClick={() => setFilter('inactive')}
              className={`filter-btn ${filter === 'inactive' ? 'active' : ''}`}
              style={{
                background: filter === 'inactive' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: filter === 'inactive' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: filter === 'inactive' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              Inactive ({trips.filter(t => !isTripActive(t.endDate)).length})
            </button>
          </div>
        </div>

        {/* Date Filter */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date Range</h3>
          <div className="trips-filter">
            <button
              onClick={() => setDateFilter('all')}
              className={`filter-btn ${dateFilter === 'all' ? 'active' : ''}`}
              style={{
                background: dateFilter === 'all' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: dateFilter === 'all' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: dateFilter === 'all' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              All Dates
            </button>
            <button
              onClick={() => setDateFilter('upcoming')}
              className={`filter-btn ${dateFilter === 'upcoming' ? 'active' : ''}`}
              style={{
                background: dateFilter === 'upcoming' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: dateFilter === 'upcoming' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: dateFilter === 'upcoming' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              Upcoming
            </button>
            <button
              onClick={() => setDateFilter('current')}
              className={`filter-btn ${dateFilter === 'current' ? 'active' : ''}`}
              style={{
                background: dateFilter === 'current' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: dateFilter === 'current' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: dateFilter === 'current' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              Current
            </button>
            <button
              onClick={() => setDateFilter('past')}
              className={`filter-btn ${dateFilter === 'past' ? 'active' : ''}`}
              style={{
                background: dateFilter === 'past' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: dateFilter === 'past' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: dateFilter === 'past' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              Past
            </button>
          </div>
        </div>

        {/* Transportation Filter */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Transportation</h3>
          <div className="trips-filter">
            <button
              onClick={() => setTransportationFilter('all')}
              className={`filter-btn ${transportationFilter === 'all' ? 'active' : ''}`}
              style={{
                background: transportationFilter === 'all' ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                color: transportationFilter === 'all' ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                borderColor: transportationFilter === 'all' ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0')
              }}
            >
              All Types
            </button>
            {transportationOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  onClick={() => setTransportationFilter(option.value)}
                  className={`filter-btn ${transportationFilter === option.value ? 'active' : ''}`}
                  style={{
                    background: transportationFilter === option.value ? '#faa935' : (theme === 'dark' ? '#2a3142' : '#fff'),
                    color: transportationFilter === option.value ? '#fff' : (theme === 'dark' ? '#e5e7eb' : '#0b2727'),
                    borderColor: transportationFilter === option.value ? '#faa935' : (theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : '#e0e0e0'),
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Icon size={16} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '60px 20px',
            borderRadius: '16px',
            background: theme === 'dark' ? '#2a3142' : '#fff',
            border: `1px solid ${theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)'}`,
            boxShadow: theme === 'dark' ? '0 10px 40px rgba(0, 0, 0, 0.3)' : '0 10px 40px rgba(11, 39, 39, 0.08)'
          }}>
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
              <MapPin style={{ width: '40px', height: '40px', color: '#faa935' }} />
            </div>
            <p style={{ fontSize: '18px', fontWeight: '600', color: theme === 'dark' ? '#fff' : '#0b2727', marginBottom: '8px' }}>
              {filter === 'active' 
                ? 'No active trips found' 
                : filter === 'inactive'
                ? 'No inactive trips found'
                : 'No trips found'}
            </p>
            <p style={{ fontSize: '14px', color: theme === 'dark' ? '#9ca3af' : '#6e7074', marginBottom: '20px', lineHeight: '1.6' }}>
              {filter === 'all' && dateFilter === 'all' && transportationFilter === 'all'
                ? 'Create your first trip to start planning your adventure'
                : 'Try adjusting your filters to see more trips'}
            </p>
            {filter === 'all' && dateFilter === 'all' && transportationFilter === 'all' && (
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
                style={{
                  background: theme === 'dark' ? '#2a3142' : '#fff',
                  borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.3)' : 'rgba(250, 169, 53, 0.2)',
                  boxShadow: theme === 'dark' ? '0 10px 40px rgba(0, 0, 0, 0.3)' : '0 10px 40px rgba(11, 39, 39, 0.08)'
                }}
              >
                <div className="trip-card-header">
                  {trip.destination.substring(0, 2).toUpperCase()}
                </div>
                
                <div className="trip-card-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <h3 className="trip-card-title" style={{ color: theme === 'dark' ? '#fff' : '#0b2727' }}>{trip.tripName}</h3>
                    <span className={`badge ${
                      isTripActive(trip.endDate) ? 'badge--active' : 'badge--inactive'
                    }`}>
                      {isTripActive(trip.endDate) ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="trip-card-meta">
                    <div className="trip-card-meta-item" style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074' }}>
                      <MapPin size={16} style={{ color: '#faa935' }} />
                      <span>{trip.destination}</span>
                    </div>

                    <div className="trip-card-meta-item" style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074' }}>
                      <Calendar size={16} style={{ color: '#faa935' }} />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    {trip.transportation && (
                      <div className="trip-card-meta-item" style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074' }}>
                        {(() => {
                          const option = transportationOptions.find(opt => opt.value === trip.transportation);
                          const Icon = option?.icon || Plane;
                          return <Icon size={16} style={{ color: '#faa935' }} />;
                        })()}
                        <span>
                          {transportationOptions.find(opt => opt.value === trip.transportation)?.label || "Transportation"}
                        </span>
                      </div>
                    )}
                  </div>

                  {trip.description && (
                    <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6e7074', fontSize: '14px', marginTop: '12px', lineHeight: '1.5' }}>
                      {trip.description.length > 100
                        ? `${trip.description.substring(0, 100)}...`
                        : trip.description}
                    </p>
                  )}

                  <div className="trip-card-actions">
                    <button
                      data-testid="trip-edit-btn"
                      onClick={() => {
                        setSelectedTrip(trip);
                        navigate(`/trips/edit/${trip.tripId}`);
                      }}
                      className="trip-card-btn trip-card-btn--edit"
                      style={{
                        flex: 1,
                        padding: '10px 16px',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: theme === 'dark' ? 'rgba(250, 169, 53, 0.2)' : 'rgba(250, 169, 53, 0.15)',
                        color: theme === 'dark' ? '#faa935' : '#0b2727',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#faa935';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(250, 169, 53, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.2)' : 'rgba(250, 169, 53, 0.15)';
                        e.currentTarget.style.color = theme === 'dark' ? '#faa935' : '#0b2727';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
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
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: theme === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.15)',
                        color: theme === 'dark' ? '#81c784' : '#2e7d32',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#4caf50';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.15)';
                        e.currentTarget.style.color = theme === 'dark' ? '#81c784' : '#2e7d32';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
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
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: theme === 'dark' ? 'rgba(244, 67, 54, 0.2)' : 'rgba(244, 67, 54, 0.15)',
                        color: theme === 'dark' ? '#ef5350' : '#c62828',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f44336';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(244, 67, 54, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(244, 67, 54, 0.2)' : 'rgba(244, 67, 54, 0.15)';
                        e.currentTarget.style.color = theme === 'dark' ? '#ef5350' : '#c62828';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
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
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        background: theme === 'dark' ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.15)',
                        color: theme === 'dark' ? '#ba68c8' : '#6a1b9a',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#9c27b0';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(156, 39, 176, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = theme === 'dark' ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.15)';
                        e.currentTarget.style.color = theme === 'dark' ? '#ba68c8' : '#6a1b9a';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <Download size={14} />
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