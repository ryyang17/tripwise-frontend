import React from 'react';
import { sampleTrips } from '../mockData';
import { sampleBudgets } from '../mockBudgetData';

const BudgetOverview = ({ setCurrentView }) => {
  // Combine trips with their budget data
  const tripsWithBudgets = sampleTrips.map(trip => {
    const budget = sampleBudgets.find(b => b.tripId === trip.id);
    return { ...trip, budget };
  });

  // Function to calculate percentage spent
  const calculatePercentage = (spent, allocated) => {
    return ((spent / allocated) * 100).toFixed(1);
  };

  // Function to format currency
  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(amount);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Dashboard
        </button>
        <h2 className="text-2xl font-bold">Past Trips Budget Overview</h2>
      </div>
      
      {tripsWithBudgets.map(trip => (
        trip.budget && (
          <div key={trip.id} className="p-6 rounded-lg bg-white shadow-lg mb-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">{trip.name}</h3>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-gray-100 text-blue-600 hover:bg-gray-200">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M13 21h8"></path>
                    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path>
                  </svg>
                </button>
                <button className="p-2 rounded-lg bg-gray-100 text-red-600 hover:bg-gray-200">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M10 11v6"></path>
                    <path d="M14 11v6"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                    <path d="M3 6h18"></path>
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                    <path d="M4 10h12"></path>
                    <path d="M4 14h9"></path>
                    <path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"></path>
                  </svg>
                  <span className="font-medium text-gray-700">Total Budget</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(trip.budget.totalBudget, trip.budget.currency)}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
                    <path d="M16 7h6v6"></path>
                    <path d="m22 7-8.5 8.5-5-5L2 17"></path>
                  </svg>
                  <span className="font-medium text-gray-700">Total Spent</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(
                    trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                    trip.budget.currency
                  )}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500">
                    <path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"></path>
                    <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
                  </svg>
                  <span className="font-medium text-gray-700">Progress</span>
                </div>
                <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-500 transition-all duration-300"
                    style={{
                      width: `${calculatePercentage(
                        trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                        trip.budget.totalBudget
                      )}%`
                    }}
                  ></div>
                </div>
                <p className="mt-2 text-sm text-gray-600">
                  {calculatePercentage(
                    trip.budget.categories.reduce((acc, cat) => acc + cat.spent, 0),
                    trip.budget.totalBudget
                  )}% of budget used
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Categories</h4>
              {trip.budget.categories.map((category, index) => (
                <div key={index} className="p-4 rounded-lg bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-gray-600">
                      {formatCurrency(category.spent, trip.budget.currency)} / 
                      {formatCurrency(category.allocated, trip.budget.currency)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        calculatePercentage(category.spent, category.allocated) > 90
                          ? 'bg-red-500'
                          : calculatePercentage(category.spent, category.allocated) > 75
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      } transition-all duration-300`}
                      style={{
                        width: `${calculatePercentage(category.spent, category.allocated)}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-lg bg-gray-50">
              <h4 className="font-medium mb-2 text-gray-900">Notes</h4>
              <p className="text-gray-600">{trip.budget.notes}</p>
            </div>

            <button className="mt-6 px-4 py-2 rounded-lg flex items-center gap-2 bg-blue-500 text-white hover:bg-blue-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <path d="M5 12h14"></path>
                <path d="M12 5v14"></path>
              </svg>
              Add Expense
            </button>
          </div>
        )
      ))}
    </div>
  );
};

export default BudgetOverview;
