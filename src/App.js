import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Dashboard from './components/dashboard/Dashboard';
import Profile from './components/profile/Profile';
import CreateTrip from './components/trips/CreateTrip';
import EditTrip from './components/trips/EditTrip';
import TripsList from './components/trips/TripsList';
import TripParticipantsManager from './components/trips/TripParticipantsManager';
import CreateActivity from './components/trips/CreateActivity';
import EditActivity from './components/trips/EditActivity';
import Itinerary from './components/trips/Itinerary';
import CreateBudget from './components/budget/CreateBudget';
import EditBudget from './components/budget/EditBudget';
import ExpenseList from './components/expenses/ExpenseList';
import CreateExpense from './components/expenses/CreateExpense';
import CreateSharedExpense from './components/expenses/CreateSharedExpense';
import EditSharedExpense from './components/expenses/EditSharedExpense';
import EditExpense from './components/expenses/EditExpense';
import CategoryManager from './components/expenses/CategoryManager';
import CreateCategory from './components/expenses/CreateCategory';
import EditCategory from './components/expenses/EditCategory';
import BudgetOverview from './components/budget/BudgetOverview';
import { useTrips } from './hooks/useTrip';
import { getBudget } from './services/apiBudget';

function AppContent() {
  // TODO: Replace with real userId from authentication/session
  const userId = 1;
  const { trips, setTrips } = useTrips(userId);
  const [budgets, setBudgets] = React.useState([]);
  const [selectedTrip, setSelectedTrip] = React.useState(null);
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
    theme,
    selectedTrip,
    setSelectedTrip,
    userId // Pass userId to all components
  };

  return (
    <Router>
      <div className={`App min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-black'}`}> 
        <Routes>
          <Route path="/" element={<Dashboard {...appProps} toggleTheme={toggleTheme} />} />
          <Route path="/profile" element={<Profile userId={userId} {...appProps} />} />
          <Route path="/trips" element={<TripsList {...appProps} budgets={budgets} setBudgets={setBudgets} />} />
          <Route path="/trips/create" element={<CreateTrip {...appProps} />} />
          <Route path="/trips/edit/:id" element={<EditTrip {...appProps} trip={selectedTrip} />} />
          <Route path="/trips/:id/participants" element={<TripParticipantsManager theme={theme} />} />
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
          <Route path="/budget/overview" element={<BudgetOverview {...appProps} />} />
          <Route path="/expenses/:id" element={<ExpenseList theme={theme} />} />
          <Route path="/expenses/:id/create" element={<CreateExpense theme={theme} />} />
          <Route path="/expenses/:id/create-shared" element={<CreateSharedExpense theme={theme} />} />
          <Route path="/expenses/:id/edit/:expenseId" element={<EditExpense theme={theme} />} />
          <Route path="/expenses/:id/edit-shared/:expenseId" element={<EditSharedExpense theme={theme} />} />
          <Route path="/categories" element={<CategoryManager theme={theme} />} />
          <Route path="/categories/create" element={<CreateCategory theme={theme} />} />
          <Route path="/categories/edit/:id" element={<EditCategory theme={theme} />} />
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