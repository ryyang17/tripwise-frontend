import React, { useState } from 'react';
import { Trip } from '../hooks/useTrip';
import TripsList from './TripsList';
import CreateTrip from './CreateTrip';
import EditTrip from './EditTrip';
import { View } from '../types';

interface TripsManagerProps {
  initialTrips: Trip[];
  theme: 'dark' | 'light';
}

const TripsManager: React.FC<TripsManagerProps> = ({ initialTrips, theme }) => {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');

  return (
    <>
      {currentView === 'list' && (
        <TripsList
          trips={trips}
          setTrips={setTrips}
          theme={theme}
          selectedTrip={selectedTrip}
          setSelectedTrip={setSelectedTrip}
          setCurrentView={(view: View) => setCurrentView(view)}
        />
      )}

      {currentView === 'create' && (
        <CreateTrip
          theme={theme}
          setCurrentView={(view: View) => setCurrentView(view)}
          trips={trips}
          setTrips={setTrips}
        />
      )}

      {currentView === 'edit' && selectedTrip && (
        <EditTrip
          trip={selectedTrip}
          theme={theme}
          setCurrentView={(view: View) => setCurrentView(view)}
          trips={trips}
          setTrips={setTrips}
        />
      )}
    </>
  );
};

export default TripsManager;
