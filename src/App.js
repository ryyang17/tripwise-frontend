import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import CreateTrip from './components/CreateTrip';
import TripsList from './components/TripsList.js';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [trips, setTrips] = useState([]);
  const [user] = useState({
    name: 'John Doe',
    bio: 'Adventure seeker and travel enthusiast.'
  });

  const appProps = {
    currentView,
    setCurrentView,
    trips,
    setTrips,
    user
  };

  const renderCurrentView = () => {
    switch(currentView) {
      case 'profile':
        return <Profile {...appProps} />;
      case 'create':
        return <CreateTrip {...appProps} />;
      case 'trips':
        return <TripsList {...appProps} />;
      default:
        return <Dashboard {...appProps} />;
    }
  };

  return (
    <div className="App">
      {renderCurrentView()}
    </div>
  );
}

export default App;