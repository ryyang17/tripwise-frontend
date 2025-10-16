import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Dashboard from './components/dashboard/Dashboard';
import Profile from './components/profile/Profile';
import CreateTrip from './components/trips/CreateTrip';
import EditTrip from './components/trips/EditTrip';
import TripsList from './components/trips/TripsList';
import CreateActivity from './components/trips/CreateActivity';
import EditActivity from './components/trips/EditActivity';
import Itinerary from './components/trips/Itinerary';
import CreateBudget from './components/budget/CreateBudget';
import EditBudget from './components/budget/EditBudget';
import { useTrips } from './hooks/useTrip';
import { getBudget } from './services/apiBudget';

function AppContent() {
  const { trips, setTrips } = useTrips(1);
  const [budgets, setBudgets] = React.useState([]);
  const [selectedTrip, setSelectedTrip] = React.useState(null);
  const [user] = React.useState({
    name: 'John Doe',
    bio: 'Adventure seeker and travel enthusiast.'
  });
  const { theme } = useTheme();
  const { toggleTheme } = useTheme();
  // Fetch budgets for all trips
  React.useEffect(() => {
    const fetchBudgets = async () => {
      if (trips && trips.length > 0) {
        try {
          const budgetPromises = trips.map(trip => getBudget(trip.tripId));
          const budgetResults = await Promise.all(budgetPromises);
          const validBudgets = budgetResults.filter(budget => budget !== null);
          setBudgets(validBudgets);
        } catch (error) {
          console.error('Error fetching budgets:', error);
          setBudgets([]);
        }
      }
    };
    fetchBudgets();
  }, [trips]);

  const appProps = {
    trips,
    setTrips,
    budgets,
    setBudgets,
    user,
    theme,
    selectedTrip,
    setSelectedTrip
  };

  return (
    <Router>
      <div className={`App min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-black'}`}> 
        <Routes>
          <Route path="/" element={<Dashboard {...appProps} toggleTheme={toggleTheme} />} />
          <Route path="/profile" element={<Profile {...appProps} />} />
          <Route path="/trips" element={<TripsList {...appProps} budgets={budgets} setBudgets={setBudgets} />} />
          <Route path="/trips/create" element={<CreateTrip {...appProps} />} />
          <Route path="/trips/edit/:id" element={<EditTrip {...appProps} trip={selectedTrip} />} />
          <Route path="/itinerary/:id" element={<Itinerary 
            tripId={selectedTrip?.tripId}
            theme={theme}
            startDate={selectedTrip?.startDate}
            endDate={selectedTrip?.endDate}
          />} />
          <Route path="/itinerary/:id/create" element={<CreateActivity theme={theme} />} />
          <Route path="/itinerary/:id/edit/:activityId" element={<EditActivity theme={theme} />} />
          <Route path="/budget/create/:tripId" element={<CreateBudget theme={theme} />} />
          <Route path="/budget/edit/:tripId/:budgetId" element={<EditBudget theme={theme} />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;