import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Receipt, DollarSign, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpense } from '../../hooks/useExpense';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import { useBudget } from '../../hooks/useBudget';
import { useCurrency } from '../../hooks/useCurrency';
import { Expense } from '../../types/expense';
import CurrencySelector from '../common/CurrencySelector';

interface CreateExpenseProps {
  theme: 'dark' | 'light';
}

const CreateExpense: React.FC<CreateExpenseProps> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const navigate = useNavigate();
  useAuth();
  const { addExpense, expenses, fetchExpenses } = useExpense(tripId);
  const { categories, fetchActiveCategories } = useExpenseCategory();
  const { budget, fetchBudget } = useBudget();
  const { 
    preferredCurrency, 
    convertAmount, 
    formatCurrency: formatCurrencyAmount
  } = useCurrency();

  const [form, setForm] = useState<Omit<Expense, 'expenseId' | 'createdDate'>>({
    tripId,
    description: '',
    amount: 0,
    originalAmount: 0,
    currency: preferredCurrency || 'EUR',
    category: { categoryId: 0, categoryName: '', isActive: true, createdDate: '' },
    expenseDate: new Date().toISOString().split('T')[0],
    receiptUrl: '',
    isValidated: false
  });

  const [submitLoading, setSubmitLoading] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    fetchActiveCategories();
    fetchExpenses();
    fetchBudget(tripId);
  }, [fetchActiveCategories, fetchExpenses, fetchBudget, tripId]);

  useEffect(() => {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    setTotalExpenses(total);
  }, [expenses]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'categoryId') {
      const selectedCategory = categories.find(cat => cat.categoryId === Number(value));
      if (selectedCategory) {
        setForm({ ...form, category: selectedCategory });
      }
    } else if (name === 'originalAmount') {
      const originalAmount = Number(value);
      setForm({
        ...form,
        originalAmount,
        amount: originalAmount // Will be updated with conversion if currencies differ
      });
      
      // Convert to preferred currency if different
      if (form.currency !== preferredCurrency && originalAmount > 0) {
        handleCurrencyConversion(originalAmount, form.currency);
      } else {
        setConvertedAmount(null);
      }
    } else {
      setForm({
        ...form,
        [name]: name === 'amount' ? Number(value) : value
      });
    }
  };

  // Handle currency conversion
  const handleCurrencyConversion = async (amount: number, fromCurrency: string) => {
    if (fromCurrency === preferredCurrency || amount <= 0) {
      setConvertedAmount(null);
      setForm(prev => ({ ...prev, amount: prev.originalAmount }));
      return;
    }

    setIsConverting(true);
    try {
      const converted = await convertAmount(amount, fromCurrency, preferredCurrency);
      if (converted !== null) {
        setConvertedAmount(converted);
        setForm(prev => ({ ...prev, amount: converted }));
      }
    } catch (error) {
      console.error('Currency conversion failed:', error);
    } finally {
      setIsConverting(false);
    }
  };

  // Handle currency selector change
  const handleCurrencyChange = (currencyCode: string) => {
    setForm(prev => ({ 
      ...prev, 
      currency: currencyCode 
    }));
    
    if (form.originalAmount > 0 && currencyCode !== preferredCurrency) {
      handleCurrencyConversion(form.originalAmount, currencyCode);
    } else {
      setConvertedAmount(null);
      setForm(prev => ({ ...prev, amount: prev.originalAmount }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category.categoryId) {
      alert('Please select a category');
      return;
    }
    setSubmitLoading(true);
    try {
      await addExpense(form);
      navigate(`/expenses/${tripId}`);
    } catch (error) {
      console.error('Failed to add expense:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const formatCurrency = useCallback((amount: number, currencyCode?: string) => {
    // Use budget currency if available, otherwise use provided currency or preferred currency
    const currency = budget?.currency || currencyCode || preferredCurrency;
    return formatCurrencyAmount(amount, currency);
  }, [budget, preferredCurrency, formatCurrencyAmount]);

  const newTotal = totalExpenses + form.amount;
  const willExceedBudget = budget && newTotal > budget.totalBudget;

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <Receipt className="inline-block mr-2 mb-1" size={32} />
            Add New Expense
          </h2>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Track your spending for this trip
          </p>
        </div>

        {/* Budget Info Banner */}
        {budget && (
          <div className={`mb-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-yellow-900 bg-opacity-20 border-yellow-700'  : 'bg-yellow-50 border-yellow-200'} border`}>
            <div className="flex justify-between items-center mb-2">
              <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Budget Overview
              </span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Total Budget:</span>
                <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {formatCurrency(budget.totalBudget)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Already Spent:</span>
                <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {formatCurrency(totalExpenses)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Remaining:</span>
                <span className={`font-semibold ${
                  budget.totalBudget - totalExpenses < 0 ? 'text-red-500' : theme === 'dark' ? 'text-green-400' : 'text-green-600'
                }`}>
                  {formatCurrency(budget.totalBudget - totalExpenses)}
                </span>
              </div>
              {form.amount > 0 && (
                <div className="flex justify-between pt-2 border-t mt-2">
                  <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    After this expense:
                  </span>
                  <span className={`font-bold ${
                    willExceedBudget ? 'text-red-500' : theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {formatCurrency(budget.totalBudget - newTotal)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Warning if will exceed budget */}
        {willExceedBudget && form.amount > 0 && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900 dark:bg-opacity-20 border-l-4 border-red-500">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={20} />
              <div>
                <h4 className={`font-semibold text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                  Warning: This will exceed your budget!
                </h4>
                <p className={`text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-700'}`}>
                  You'll be {formatCurrency(newTotal - budget.totalBudget)} over budget.
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Description */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Description *
            </label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g., Hotel accommodation"
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>

          {/* Currency Selection */}
          <div>
            <CurrencySelector
              value={form.currency}
              onChange={handleCurrencyChange}
              theme={theme}
              label="Expense Currency"
            />
          </div>

          {/* Amount */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              <DollarSign className="inline-block mr-1 mb-1" size={16} />
              Amount in {form.currency} *
            </label>
            <input
              type="number"
              name="originalAmount"
              value={form.originalAmount}
              onChange={handleChange}
              step="0.01"
              min="0"
              placeholder="0.00"
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            
            {/* Currency Conversion Display */}
            {form.currency !== preferredCurrency && form.originalAmount > 0 && (
              <div className={`mt-2 p-3 rounded-lg ${
                theme === 'dark' ? 'bg-slate-700 border border-slate-600' : 'bg-gray-50 border border-gray-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    Converted to {preferredCurrency}:
                  </span>
                  {isConverting ? (
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Converting...
                    </span>
                  ) : convertedAmount !== null ? (
                    <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {formatCurrency(convertedAmount)}
                    </span>
                  ) : (
                    <span className={`text-sm text-red-500`}>
                      Conversion failed
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  This converted amount will be used for budget calculations
                </p>
              </div>
            )}
          </div>

          {/* Category */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Category *
              </label>
              <button
                type="button"
                onClick={() => navigate(`/categories/create`)}
                className={`text-xs px-3 py-1 rounded transition-colors ${
                  theme === 'dark'
                    ? 'text-blue-400 hover:bg-slate-700'
                    : 'text-blue-600 hover:bg-gray-100'
                }`}
              >
                + New Category
              </button>
            </div>
            {categories.length === 0 ? (
              <div className={`p-4 rounded-lg border-2 border-dashed ${
                theme === 'dark' ? 'border-slate-600 bg-slate-700' : 'border-gray-300 bg-gray-50'
              }`}>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  No categories available. Please create a category first.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`/categories/create`)}
                  className={`mt-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  Create Category
                </button>
              </div>
            ) : (
              <select
                name="categoryId"
                value={form.category.categoryId}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                required
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Expense Date */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Date *
            </label>
            <input
              type="date"
              name="expenseDate"
              value={form.expenseDate}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>

          {/* Receipt URL (optional) */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Receipt URL (optional)
            </label>
            <input
              type="url"
              name="receiptUrl"
              value={form.receiptUrl}
              onChange={handleChange}
              placeholder="https://..."
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={`flex-1 px-6 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'border-yellow-700 text-yellow-200 hover:bg-yellow-900 hover:text-yellow-100'
                  : 'border-yellow-400 text-yellow-700 hover:bg-yellow-100'
              } font-medium transition-colors`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitLoading}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors btn-primary--filled ${
                theme === 'dark'
                  ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900'
                  : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {submitLoading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateExpense;
