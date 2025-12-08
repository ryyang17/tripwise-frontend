import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import RegisterPage from './components/RegisterPage';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import AboutPage from './components/AboutPage';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './components/Dashboard';
import Profile from './components/user/Profile';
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
import { useAuth } from './context/AuthContext';
import { getBudget } from './services/apiBudget';

function AppContent() {
  const { user } = useAuth();
  const userId = user?.userId;
  const { trips, setTrips, fetchTrips } = useTrips(userId);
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
    fetchTrips,
    budgets,
    setBudgets,
    theme,
    selectedTrip,
    setSelectedTrip,
    userId
  };

  return (
    <Router>
      <div className={`App min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-black'}`}> 
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage {...appProps} toggleTheme={toggleTheme}/>} />
          <Route path="/register" element={<RegisterPage {...appProps} toggleTheme={toggleTheme}/>} />
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            {/* Redirect /dashboard to /dashboard/:userId */}
            <Route path="/dashboard" element={<Navigate to={userId ? `/dashboard/${userId}` : '/login'} replace />} />
            <Route path="/dashboard/:userId" element={<Dashboard {...appProps} userId={userId} toggleTheme={toggleTheme} />} />
            <Route path="/profile/:userId" element={<Profile userId={userId} {...appProps} />} />
            <Route path="/trips/:userId" element={<TripsList {...appProps} budgets={budgets} setBudgets={setBudgets} userId={userId} />} />
            <Route path="/trips/create/:userId" element={<CreateTrip {...appProps} userId={userId} />} />
            <Route path="/trips/edit/:id/:userId" element={<EditTrip {...appProps} userId={userId} />} />
            <Route path="/trips/:id/participants/:userId" element={<TripParticipantsManager theme={theme} userId={userId} />} />
            <Route path="/itinerary/:id/:userId" element={<Itinerary 
              tripId={selectedTrip?.tripId}
              theme={theme}
              startDate={selectedTrip?.startDate}
              endDate={selectedTrip?.endDate}
              userId={userId}
            />} />
            <Route path="/itinerary/:id/create/:userId" element={<CreateActivity theme={theme} userId={userId} />} />
            <Route path="/itinerary/:id/edit/:activityId/:userId" element={<EditActivity theme={theme} userId={userId} />} />
            <Route path="/budget/create/:tripId/:userId" element={<CreateBudget theme={theme} userId={userId} />} />
            <Route path="/budget/edit/:tripId/:budgetId/:userId" element={<EditBudget theme={theme} userId={userId} />} />
            <Route path="/budget/overview/:userId" element={<BudgetOverview {...appProps} userId={userId} />} />
            <Route path="/expenses/:id/:userId" element={<ExpenseList theme={theme} userId={userId} />} />
            <Route path="/expenses/:id/create/:userId" element={<CreateExpense theme={theme} userId={userId} />} />
            <Route path="/expenses/:id/create-shared/:userId" element={<CreateSharedExpense theme={theme} userId={userId} />} />
            <Route path="/expenses/:id/edit/:expenseId/:userId" element={<EditExpense theme={theme} userId={userId} />} />
            <Route path="/expenses/:id/edit-shared/:expenseId/:userId" element={<EditSharedExpense theme={theme} userId={userId} />} />
            <Route path="/categories/:userId" element={<CategoryManager theme={theme} userId={userId} />} />
            <Route path="/categories/create/:userId" element={<CreateCategory theme={theme} userId={userId} />} />
            <Route path="/categories/edit/:id/:userId" element={<EditCategory theme={theme} userId={userId} />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;