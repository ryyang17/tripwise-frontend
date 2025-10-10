
import React, { useState, useEffect } from "react";
import { getBudgetByTrip, setBudgetForTrip } from "../../services/apiTrips";

interface Category {
  name: string;
  spent: number;
  allocated: number;
}

interface Budget {
  tripId: string | number;
  totalBudget: number;
  currency: string;
  categories: Category[];
  notes?: string;
}

interface Trip {
  id: string | number;
  name: string;
  budget?: Budget;
}

interface BudgetOverviewProps {
  setCurrentView: (view: string) => void;
  trips: Trip[];
  budgets: Budget[];
  theme?: string;
  currentView: string;
  user?: {
    name: string;
    bio: string;
  };
  tripId: number;
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({
  setCurrentView, 
  trips, 
  budgets, 
  theme = 'light',
  tripId
}) => {
  const [newBudget, setNewBudget] = useState<number>(0);
  const [currency, setCurrency] = useState<string>("USD");

  // Combine trips with their budget data
  const tripsWithBudgets = trips.map(trip => {
    const budget = budgets.find(b => b.tripId === trip.id);
    return { ...trip, budget };
  });

  // Function to calculate percentage spent
  const calculatePercentage = (spent: number, allocated: number): number => {
    if (allocated === 0) return 0;
    return Math.min(parseFloat(((spent / allocated) * 100).toFixed(1)), 100);
  };

  // Function to format currency
  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };

  useEffect(() => {
    // Fetch the budget for the given trip
    const fetchBudget = async () => {
      try {
        const budgetData = await getBudgetByTrip(tripId);
        setCurrency(budgetData.currency);
      } catch (error) {
        console.error("Failed to fetch budget", error);
      }
    };

    fetchBudget();
  }, [tripId]);

  const handleSetBudget = async () => {
    try {
      await setBudgetForTrip(tripId, { totalBudget: newBudget, currency });
      alert("Budget updated successfully!");
    } catch (error) {
      console.error("Failed to set budget", error);
      alert("Failed to update budget.");
    }
  };

  return ( 
    <div className={`p-6 ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'}`}> 
  <div className="flex items-center justify-between mb-6"> 
        <button
          onClick={() => setCurrentView('dashboard')}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            theme === 'dark' 
              ? 'text-gray-300 bg-slate-800 hover:bg-slate-700' 
              : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Dashboard
        </button>
        <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Past Trips Budget Overview
        </h2>
      </div>
      
  {tripsWithBudgets.map(trip => trip.budget && ( 
          <div 
            key={trip.id} 
            className={`p-6 rounded-lg mb-6 shadow-lg ${ 
              theme === 'dark' ? 'bg-slate-800' : 'bg-white' 
            }`} 
          > 
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-2xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {trip.name}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className={`p-4 rounded-lg ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={theme === 'dark' ? 'text-green-400' : 'text-green-500'}>
                  <path d="M4 10h12"></path>
                  <path d="M4 14h9"></path>
                  <path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"></path>
                </svg>
                <span className={`font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Total Budget
                </span>
              </div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {formatCurrency(trip.budget.totalBudget, trip.budget.currency)}
              </p>
            </div>

            <div className={`p-4 rounded-lg ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}>
                  <path d="M16 7h6v6"></path>
                  <path d="m22 7-8.5 8.5-5-5L2 17"></path>
                </svg>
                <span className={`font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Total Spent
                </span>
              </div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {formatCurrency(
                  trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                  trip.budget.currency
                )}
              </p>
            </div>

            <div className={`p-4 rounded-lg ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}>
                  <path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"></path>
                  <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
                </svg>
                <span className={`font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>Progress</span>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
                  } transition-all duration-300`}
                  style={{
                    width: `${calculatePercentage(
                      trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                      trip.budget.totalBudget
                    )}%`
                  }}
                ></div>
              </div>
              <p className={`mt-2 text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {calculatePercentage(
                  trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                  trip.budget.totalBudget
                )}% of budget used
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className={`font-medium ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Categories</h4>
            {trip.budget.categories.map((category, index) => (
              <div key={index} className={`p-4 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
              }`}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>{category.name}</span>
                  <span className={
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }>
                    {formatCurrency(category.spent, trip.budget?.currency ?? 'USD')} / 
                    {formatCurrency(category.allocated, trip.budget?.currency ?? 'USD')}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      calculatePercentage(category.spent, category.allocated) > 90
                        ? theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
                        : calculatePercentage(category.spent, category.allocated) > 75
                        ? theme === 'dark' ? 'bg-yellow-600' : 'bg-yellow-500'
                        : theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                    } transition-all duration-300`}
                    style={{
                      width: `${calculatePercentage(category.spent, category.allocated)}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          {trip.budget.notes && ( 
            <div className={`mt-6 p-4 rounded-lg ${ 
              theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50' 
            }`}> 
              <h4 className={`font-medium mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Notes</h4>
              <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {trip.budget.notes}
              </p>
            </div>
          )}

          <button 
            onClick={() => setCurrentView('budgetManager')}
            className={`mt-6 px-4 py-2 rounded-lg flex items-center gap-2 ${
              theme === 'dark'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14"></path>
              <path d="M12 5v14"></path>
            </svg>
            Add Expense
          </button>
        </div>
      ))}

      <div className={`mt-8 p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-slate-800' : 'bg-white'
      }`}>
        <h3 className={`text-xl font-bold mb-4 ${ 
          theme === 'dark' ? 'text-white' : 'text-gray-900' 
        }`}> 
          Set or Update Budget
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Budget Amount
            </label>
            <input
              type="number"
              value={newBudget}
              onChange={(e) => setNewBudget(parseFloat(e.target.value))}
              placeholder="Enter budget amount"
              className={`block w-full p-3 rounded-lg border transition-all focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600 focus:ring-blue-500'
                  : 'bg-gray-50 text-gray-900 border-gray-300 focus:ring-blue-500'
              }`}
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Currency
            </label>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              className={`block w-full p-3 rounded-lg border transition-all focus:ring-2 focus:ring-blue-500 ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600 focus:ring-blue-500'
                  : 'bg-gray-50 text-gray-900 border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>
        <button 
          onClick={handleSetBudget}
          className={`mt-4 px-4 py-2 rounded-lg flex items-center gap-2 w-full ${
            theme === 'dark'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14"></path>
            <path d="M12 5v14"></path>
          </svg>
          Set Budget
        </button>
      </div>
    </div>
  );
};

export default BudgetOverview;