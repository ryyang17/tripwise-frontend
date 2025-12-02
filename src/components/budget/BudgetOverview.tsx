import React, { useState, useEffect } from 'react';
import { ArrowLeft, DollarSign, TrendingUp, TrendingDown, AlertTriangle, Plus, Edit, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getExpenses } from '../../services/apiExpense';
import { useCurrency } from '../../hooks/useCurrency';
import { Budget } from '../../types/Budget';

interface BudgetOverviewProps {
  theme: 'dark' | 'light';
  trips: Array<any>;
  budgets: Budget[];
}

interface BudgetWithExpenses extends Budget {
  // Ensure trip is required here to match the objects returned in fetch (we always attach trip)
  trip: NonNullable<Budget['trip']>;
  totalExpenses: number;
  remainingBudget: number;
  percentageUsed: number;
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ theme, trips, budgets }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { preferredCurrency } = useCurrency();
  const [budgetData, setBudgetData] = useState<BudgetWithExpenses[]>([]);
  const [loading, setLoading] = useState(true);

  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
    : 'bg-gradient-to-br from-white via-gray-100 to-white text-black';

  useEffect(() => {
    const fetchBudgetData = async () => {
      setLoading(true);
      try {
        const budgetWithExpenses = await Promise.all(
          trips.map(async (trip) => {
            const budget = budgets.find((b: any) => 
              (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId)
            );
            
            if (budget) {
              try {
                const expenses = await getExpenses(trip.tripId);
                const totalExpenses = expenses?.reduce((sum: number, expense: any) => 
                  sum + (expense.amount || 0), 0) || 0;
                
                const remainingBudget = budget.totalBudget - totalExpenses;
                const percentageUsed = budget.totalBudget > 0 
                  ? (totalExpenses / budget.totalBudget) * 100 
                  : 0;

                return {
                  ...budget,
                  trip,
                  totalExpenses,
                  remainingBudget,
                  percentageUsed
                };
              } catch (error) {
                console.error(`Error fetching expenses for trip ${trip.tripId}:`, error);
                return {
                  ...budget,
                  trip,
                  totalExpenses: 0,
                  remainingBudget: budget.totalBudget,
                  percentageUsed: 0
                };
              }
            }
            return null;
          })
        );
        
  setBudgetData(budgetWithExpenses.filter((item): item is BudgetWithExpenses => item !== null));
      } catch (error) {
        console.error('Error fetching budget data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBudgetData();
  }, [trips, budgets]);

  const getStatusColor = (percentage: number) => {
    if (percentage >= 90) return theme === 'dark' ? 'text-red-400' : 'text-red-600';
    if (percentage >= 70) return theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600';
    return theme === 'dark' ? 'text-green-400' : 'text-green-600';
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const totalBudgetSum = budgetData.reduce((sum, budget) => sum + (budget.totalBudget || 0), 0);
  const totalExpensesSum = budgetData.reduce((sum, budget) => sum + (budget.totalExpenses || 0), 0);
  const totalRemainingSum = totalBudgetSum - totalExpensesSum;
  const overallPercentage = totalBudgetSum > 0 ? (totalExpensesSum / totalBudgetSum) * 100 : 0;

  if (loading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-lg">Loading budget overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgClass}`}>
      {/* Header */}
      <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-10`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(`/dashboard/${userId}`)}
                className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Budget Overview
                </h1>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Monitor your spending across all trips
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Overall Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Budget
                </p>
                <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {totalBudgetSum.toFixed(2)} {preferredCurrency}
                </p>
              </div>
              <div className={`p-3 rounded-full ${theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100'}`}>
                <DollarSign className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Spent
                </p>
                <p className={`text-2xl font-bold ${getStatusColor(overallPercentage)}`}>
                  {totalExpensesSum.toFixed(2)} {preferredCurrency}
                </p>
              </div>
              <div className={`p-3 rounded-full ${overallPercentage >= 70 ? 'bg-red-100' : 'bg-green-100'}`}>
                <TrendingUp className={`w-6 h-6 ${overallPercentage >= 70 ? 'text-red-600' : 'text-green-600'}`} />
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Remaining
                </p>
                <p className={`text-2xl font-bold ${totalRemainingSum >= 0 ? (theme === 'dark' ? 'text-green-400' : 'text-green-600') : (theme === 'dark' ? 'text-red-400' : 'text-red-600')}`}>
                  {totalRemainingSum.toFixed(2)} {preferredCurrency}
                </p>
              </div>
              <div className={`p-3 rounded-full ${totalRemainingSum >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                {totalRemainingSum >= 0 ? (
                  <TrendingDown className="w-6 h-6 text-green-600" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Individual Trip Budgets */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Trip Budgets
            </h2>
          </div>

          {budgetData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {budgetData.map((budget, index) => (
                <div
                  key={budget.budgetId || index}
                  className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {budget.trip?.destination || budget.trip?.tripName || 'Unknown Trip'}
                      </h3>
                      {budget.trip?.description && (
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {budget.trip.description}
                        </p>
                      )}
                      {budget.trip?.startDate && budget.trip?.endDate && (
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {new Date(budget.trip.startDate).toLocaleDateString()} - {new Date(budget.trip.endDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => budget.trip && navigate(`/expenses/${budget.trip.tripId}/${userId}`)}
                        className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                        title="View Expenses"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => budget.trip && budget.budgetId && navigate(`/budget/edit/${budget.trip.tripId}/${budget.budgetId}/${userId}`)}
                        className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                        title="Edit Budget"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Budget
                      </span>
                      <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {budget.totalBudget?.toFixed(2)} {budget.currency}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Spent
                      </span>
                      <span className={`font-semibold ${getStatusColor(budget.percentageUsed || 0)}`}>
                        {budget.totalExpenses?.toFixed(2)} {budget.currency}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Remaining
                      </span>
                      <span className={`font-semibold ${(budget.remainingBudget || 0) >= 0 ? (theme === 'dark' ? 'text-green-400' : 'text-green-600') : (theme === 'dark' ? 'text-red-400' : 'text-red-600')}`}>
                        {budget.remainingBudget?.toFixed(2)} {budget.currency}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Usage
                        </span>
                        <span className={`text-sm font-medium ${getStatusColor(budget.percentageUsed || 0)}`}>
                          {budget.percentageUsed?.toFixed(1)}%
                        </span>
                      </div>
                      <div className={`w-full bg-gray-300 rounded-full h-2 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-200'}`}>
                        <div
                          className={`h-2 rounded-full ${getProgressBarColor(budget.percentageUsed || 0)}`}
                          style={{ width: `${Math.min(budget.percentageUsed || 0, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Warning Messages */}
                    {(budget.percentageUsed || 0) >= 90 && (
                      <div className={`mt-3 p-3 rounded-lg ${theme === 'dark' ? 'bg-red-900 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
                        <div className="flex items-center">
                          <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
                          <span className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                            Budget nearly exhausted!
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={`text-center py-12 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg`}>
              <DollarSign className={`w-12 h-12 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                No budgets found
              </h3>
              <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Create budgets for your trips to track spending
              </p>
            </div>
          )}
        </div>

        {/* Trips without budgets */}
        {trips.some(trip => !budgets.find(b => (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId))) && (
          <div className="mt-8">
            <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Trips without Budget
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {trips
                .filter(trip => !budgets.find(b => (b.trip?.tripId === trip.tripId) || (b.tripId === trip.tripId)))
                .map((trip) => (
                  <div
                    key={trip.tripId}
                    className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'} shadow`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {trip.destination || trip.tripName}
                        </h3>
                        {trip.startDate && trip.endDate && (
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => navigate(`/budget/create/${trip.tripId}/${userId}`)}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white transition-colors`}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Budget</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetOverview;