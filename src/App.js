import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import CreateTrip from './components/CreateTrip';
import EditTrip from './components/EditTrip';
import TripsList from './components/TripsList';
import BudgetOverview from './components/BudgetOverview';
import Itinerary from './components/Itinerary';
import { useTrips } from './hooks/useTrip';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { trips, setTrips } = useTrips(1); // Using the useTrips hook with userId 1
  const [budgets, setBudgets] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [user] = useState({
    name: 'John Doe',
    bio: 'Adventure seeker and travel enthusiast.'
  });
  const [theme, setTheme] = useState('dark');
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const appProps = {
    currentView,
    setCurrentView,
    trips,
    setTrips,
    budgets,
    setBudgets,
    user,
    theme,
    selectedTrip,
    setSelectedTrip
  };

  

  const renderCurrentView = () => {
    switch(currentView) {
      case 'profile':
        return <Profile {...appProps} />;
      case 'create':
        return <CreateTrip {...appProps} />;
      case 'edit':
        return <EditTrip {...appProps} trip={selectedTrip} />;
      case 'trips':
        return <TripsList {...appProps} budgets={budgets} setBudgets={setBudgets} />;
      case 'budgetOverview':
        return <BudgetOverview {...appProps} />;
      case 'itinerary':
        return selectedTrip ? (
          <Itinerary 
            tripId={selectedTrip.tripId} 
            theme={theme}
            startDate={selectedTrip.startDate}
            endDate={selectedTrip.endDate}
            setCurrentView={setCurrentView}
          />
        ) : <Dashboard {...appProps} />;
      default:
        return <Dashboard {...appProps} />;
    }
  };

  return (
    <div className={`App min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-black'}`}> 
      <button 
        onClick={toggleTheme} 
        className="absolute top-4 right-4 px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-900 transition-all duration-300 z-50"
      >
        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </button>
      {renderCurrentView()}
    </div>
  );

  
}

export default App;