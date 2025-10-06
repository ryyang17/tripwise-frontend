import React from 'react';
import { Euro, PieChart, TrendingUp, Edit3, Trash2, Plus } from 'lucide-react';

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
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ setCurrentView, trips, budgets, theme = 'light' }) => {
  const calculatePercentage = (spent: number, allocated: number): number => {
    if (allocated === 0) return 0;
    return Math.min(parseFloat(((spent / allocated) * 100).toFixed(1)), 100);
  };

  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };

  return (
    <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Budget Overview
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => {}}
            className={`p-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-slate-700 text-blue-400 hover:bg-slate-600'
                : 'bg-gray-100 text-blue-600 hover:bg-gray-200'
            }`}
          >
            <Edit3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => {}}
            className={`p-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-slate-700 text-red-400 hover:bg-slate-600'
                : 'bg-gray-100 text-red-600 hover:bg-gray-200'
            }`}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <Euro className={theme === 'dark' ? 'text-green-400' : 'text-green-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Total Budget
            </span>
          </div>
          <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {formatCurrency(budgets.reduce((sum, b) => sum + b.totalBudget, 0), 'EUR')}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className={theme === 'dark' ? 'text-blue-400' : 'text-blue-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Total Spent
            </span>
          </div>
          <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {formatCurrency(budgets.reduce((sum, b) => sum + b.categories.reduce((catSum, cat) => catSum + cat.spent, 0), 0), 'EUR')}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <PieChart className={theme === 'dark' ? 'text-purple-400' : 'text-purple-500'} />
            <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Progress
            </span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${theme === 'dark' ? 'bg-green-600' : 'bg-green-500'} transition-all duration-300`}
              style={{ width: `${Math.min((budgets.reduce((sum, b) => sum + b.categories.reduce((catSum, cat) => catSum + cat.spent, 0), 0) / budgets.reduce((sum, b) => sum + b.totalBudget, 0)) * 100, 100)}%` }}
            ></div>
          </div>
          <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {calculatePercentage(budgets.reduce((sum, b) => sum + b.categories.reduce((catSum, cat) => catSum + cat.spent, 0), 0), budgets.reduce((sum, b) => sum + b.totalBudget, 0)).toFixed(1)}% of budget used
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Categories
        </h4>
        {budgets.flatMap(budget => budget.categories).map((category, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {category.name}
              </span>
              <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {formatCurrency(category.spent, 'EUR')} / {formatCurrency(category.allocated, 'EUR')}
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  (category.spent / category.allocated) > 0.9
                    ? theme === 'dark' ? 'bg-red-600' : 'bg-red-500'
                    : (category.spent / category.allocated) > 0.75
                    ? theme === 'dark' ? 'bg-yellow-600' : 'bg-yellow-500'
                    : theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                } transition-all duration-300`}
                style={{ width: `${Math.min((category.spent / category.allocated) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Expense Button */}
      <button
        onClick={() => {}}
        className={`mt-6 px-4 py-2 rounded-lg flex items-center gap-2 ${
          theme === 'dark'
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        <Plus className="w-5 h-5" />
        Add Expense
      </button>
    </div>
  );
};

export default BudgetOverview;
