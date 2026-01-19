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
  useAuth();
  const { preferredCurrency } = useCurrency();
  const [budgetData, setBudgetData] = useState<BudgetWithExpenses[]>([]);
  const [loading, setLoading] = useState(true);

  const bgClass = theme === 'dark'
    ? 'bg-[var(--dark-bg)] text-white'
    : 'bg-[var(--page-gradient)] text-[var(--heading-color)]';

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
      <div className="border-b sticky top-0 z-10" style={{ background: theme === 'dark' ? 'var(--dark-bg-secondary)' : 'var(--surface-color)', borderColor: theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)' }}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="btn-primary btn-primary--outline"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              background: 'transparent',
              color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
              borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0',
              marginBottom: '16px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? 'rgba(250, 169, 53, 0.15)' : 'rgba(250, 169, 53, 0.1)';
              e.currentTarget.style.borderColor = '#faa935';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0';
            }}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>
                  Budget Overview
                </h1>
                <p className="text-base" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>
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
          <div className="p-6 rounded-xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Total Budget</p>
                <p className="text-2xl font-bold" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>{totalBudgetSum.toFixed(2)} {preferredCurrency}</p>
              </div>
              <div className="p-3 rounded-full" style={{ background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)' }}>
                <DollarSign className="w-6 h-6" color="#fff" />
              </div>
            </div>
          </div>
          <div className="p-6 rounded-xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Total Spent</p>
                <p className="text-2xl font-bold" style={{ color: overallPercentage >= 90 ? '#ef4444' : overallPercentage >= 70 ? '#eab308' : theme === 'dark' ? '#4ade80' : '#16a34a' }}>{totalExpensesSum.toFixed(2)} {preferredCurrency}</p>
              </div>
              <div className="p-3 rounded-full" style={{ background: overallPercentage >= 90 ? '#fee2e2' : overallPercentage >= 70 ? '#fef9c3' : '#dcfce7' }}>
                <TrendingUp className="w-6 h-6" color={overallPercentage >= 90 ? '#ef4444' : overallPercentage >= 70 ? '#eab308' : '#16a34a'} />
              </div>
            </div>
          </div>
          <div className="p-6 rounded-xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Remaining</p>
                <p className="text-2xl font-bold" style={{ color: totalRemainingSum >= 0 ? (theme === 'dark' ? '#4ade80' : '#16a34a') : (theme === 'dark' ? '#ef4444' : '#dc2626') }}>{totalRemainingSum.toFixed(2)} {preferredCurrency}</p>
              </div>
              <div className="p-3 rounded-full" style={{ background: totalRemainingSum >= 0 ? '#dcfce7' : '#fee2e2' }}>
                {totalRemainingSum >= 0 ? (
                  <TrendingDown className="w-6 h-6" color="#16a34a" />
                ) : (
                  <AlertTriangle className="w-6 h-6" color="#ef4444" />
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
                  className="p-6 rounded-xl shadow-lg"
                  style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}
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
                        onClick={() => budget.trip && navigate(`/expenses/${budget.trip.tripId}`)}
                        className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-[var(--dark-bg-secondary)] text-[var(--secondary-color)]' : 'hover:bg-[var(--orange-light)] text-[var(--secondary-color)]'}`}
                        title="View Expenses"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => budget.trip && budget.budgetId && navigate(`/budget/edit/${budget.trip.tripId}/${budget.budgetId}`)}
                        className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-[var(--dark-bg-secondary)] text-[var(--secondary-color)]' : 'hover:bg-[var(--orange-light)] text-[var(--secondary-color)]'}`}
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
            <div className="text-center py-12 rounded-xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--orange-light)' }}>
              <DollarSign className="w-12 h-12 mx-auto mb-4" color={theme === 'dark' ? '#faa935' : '#faa935'} />
              <h3 className="text-lg font-medium mb-2" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>
                No budgets found
              </h3>
              <p className="text-base" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>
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
                    className="p-4 rounded-lg shadow"
                    style={{ background: theme === 'dark' ? 'var(--dark-bg-tertiary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}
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
                        onClick={() => navigate(`/budget/create/${trip.tripId}`)}
                        className="flex items-center space-x-2 btn-primary btn-primary--filled"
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