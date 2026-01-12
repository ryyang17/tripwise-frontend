import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpense } from '../../hooks/useExpense';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import { Expense } from '../../types/expense';
import { useCurrency } from '../../hooks/useCurrency';
import CurrencySelector from '../common/CurrencySelector';

interface EditExpenseProps {
  theme: 'dark' | 'light';
}

const EditExpense: React.FC<EditExpenseProps> = ({ theme }) => {
  const { id, expenseId } = useParams();
  const tripId = Number(id);
  const expenseIdNum = Number(expenseId);
  const navigate = useNavigate();
  useAuth();
  const { expenses, fetchExpenses, updateExpense } = useExpense(tripId);
  const { categories, fetchActiveCategories } = useExpenseCategory();

  const { preferredCurrency, formatCurrency: formatCurrencyAmount, convertAmount } = useCurrency();
  const [form, setForm] = useState<Partial<Expense>>({
    description: '',
    amount: 0,
    originalAmount: 0,
    currency: preferredCurrency || 'EUR',
    category: { categoryId: 0, categoryName: '', isActive: true, createdDate: '' },
    expenseDate: '',
    receiptUrl: '',
    isValidated: false
  });
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchExpenses();
    fetchActiveCategories();
  }, [fetchExpenses, fetchActiveCategories]);

  useEffect(() => {
    const expense = expenses.find(exp => exp.expenseId === expenseIdNum);
    if (expense) {
      setForm({
        description: expense.description,
        amount: expense.amount,
        originalAmount: expense.originalAmount ?? expense.amount,
        currency: expense.currency ?? preferredCurrency ?? 'EUR',
        category: expense.category,
        expenseDate: expense.expenseDate,
        receiptUrl: expense.receiptUrl,
        isValidated: expense.isValidated
      });
    }
  }, [expenses, expenseIdNum, preferredCurrency]);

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
        amount: originalAmount // wordt geupdate bij conversie
      });
      const currency = form.currency ?? preferredCurrency ?? 'EUR';
      if (currency !== preferredCurrency && originalAmount > 0) {
        handleCurrencyConversion(originalAmount, currency);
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
    setForm(prev => ({ ...prev, currency: currencyCode }));
    const originalAmount = form.originalAmount ?? 0;
    if (originalAmount > 0 && currencyCode !== preferredCurrency) {
      handleCurrencyConversion(originalAmount, currencyCode);
    } else {
      setConvertedAmount(null);
      setForm(prev => ({ ...prev, amount: originalAmount }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category?.categoryId) {
      alert('Please select a category');
      return;
    }
    setSubmitLoading(true);
    try {
      await updateExpense(expenseIdNum, form);
      navigate(`/expenses/${tripId}`);
    } catch (error) {
      console.error('Failed to update expense:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-yellow-950 bg-opacity-80': 'bg-white'}`} style={{ border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }  }>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <Receipt className="inline-block mr-2 mb-1" size={32} />
            Edit Expense
          </h2>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Update expense details
          </p>
        </div>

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
              value={form.currency ?? 'EUR'}
              onChange={handleCurrencyChange}
              theme={theme}
              label="Expense Currency"
            />
          </div>

          {/* Amount */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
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
            {(form.currency ?? 'EUR') !== preferredCurrency && (form.originalAmount ?? 0) > 0 && (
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
                      {formatCurrencyAmount(convertedAmount, preferredCurrency)}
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
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Category *
            </label>
            <select
              name="categoryId"
              value={form.category?.categoryId || 0}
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
              {submitLoading ? 'Updating...' : 'Update Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditExpense;
