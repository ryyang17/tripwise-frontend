import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Dashboard from './components/dashboard/Dashboard';
import Profile from './components/profile/Profile';
import CreateTrip from './components/trips/CreateTrip';
import EditTrip from './components/trips/EditTrip';
import TripsList from './components/trips/TripsList';
import BudgetOverview from './components/budget/BudgetOverview';
import Itinerary from './components/trips/Itinerary';
import { useTrips } from './hooks/useTrip';

function AppContent() {
  const { trips, setTrips } = useTrips(1);
  const [budgets, setBudgets] = React.useState([]);
  const [selectedTrip, setSelectedTrip] = React.useState(null);
  const [user] = React.useState({
    name: 'John Doe',
    bio: 'Adventure seeker and travel enthusiast.'
  });
  const { theme, toggleTheme } = useTheme();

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
        <button 
          onClick={toggleTheme} 
          className="absolute top-4 right-4 px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-900 transition-all duration-300 z-50"
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <Routes>
          <Route path="/" element={<Dashboard {...appProps} />} />
          <Route path="/profile" element={<Profile {...appProps} />} />
          <Route path="/trips" element={<TripsList {...appProps} budgets={budgets} setBudgets={setBudgets} />} />
          <Route path="/trips/create" element={<CreateTrip {...appProps} />} />
          <Route path="/trips/edit/:id" element={<EditTrip {...appProps} trip={selectedTrip} />} />
          <Route path="/budget" element={<BudgetOverview {...appProps} />} />
          <Route path="/itinerary/:id" element={<Itinerary 
            tripId={selectedTrip?.tripId}
            theme={theme}
            startDate={selectedTrip?.startDate}
            endDate={selectedTrip?.endDate}
          />} />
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