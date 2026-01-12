import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Users, DollarSign, Calendar, Tag, Receipt, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import { useCurrency } from '../../hooks/useCurrency';
import { useTripParticipants } from '../../hooks/useTrip';
import { useExpense } from '../../hooks/useExpense';
import { CreateSharedExpenseDto } from '../../types';
import { updateSharedExpense } from '../../services/apiTrips';
import CurrencySelector from '../common/CurrencySelector';

interface EditSharedExpenseProps {
  theme: 'dark' | 'light';
}

const EditSharedExpense: React.FC<EditSharedExpenseProps> = ({ theme }) => {
  const { id, expenseId } = useParams();
  const tripId = Number(id);
  const expenseIdNum = Number(expenseId);
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  
  const { participants, loading: participantsLoading, error: participantsError } = useTripParticipants(tripId);
  const { categories, fetchActiveCategories } = useExpenseCategory();
  const { expenses, fetchExpenses } = useExpense(tripId);
  const { 
    preferredCurrency, 
    formatCurrency: formatCurrencyAmount
  } = useCurrency();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const [form, setForm] = useState<Omit<CreateSharedExpenseDto, 'tripId'>>({
    description: '',
    amount: 0,
    currency: preferredCurrency,
    categoryId: 0,
    expenseDate: new Date().toISOString().split('T')[0],
    paidByParticipantId: 0,
    splitWithParticipantIds: [],
    splitEvenly: true,
    customSplits: {}
  });

  // Load existing expense data
  useEffect(() => {
    const loadExpenseData = async () => {
      try {
        console.log('Starting to load expenses and categories...');
        console.log('tripId:', tripId);
        
        const expensesPromise = fetchExpenses();
        const categoriesPromise = fetchActiveCategories();
        
        await Promise.all([expensesPromise, categoriesPromise]);
        console.log('Data loading completed');
      } catch (err) {
        console.error('Error during data load:', err);
        setError('Failed to load expense data');
        setDataLoaded(true); // Mark as loaded even on error to prevent hanging
      }
    };

    loadExpenseData();
  }, [fetchExpenses, fetchActiveCategories, tripId]);

  // Populate form with existing expense data - with safety timeout
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!dataLoaded && expenses.length === 0 && categories.length === 0) {
        console.warn('Data loading timeout - marking as loaded');
        setDataLoaded(true); // Force mark as loaded after 5 seconds to prevent infinite loading
      }
    }, 5000);

    console.log('Data check - expenses:', expenses.length, 'categories:', categories.length, 'participants:', participants.length, 'dataLoaded:', dataLoaded);

    // Mark as loaded if we have expenses and categories (participants might fail with 401, but we can still edit with empty participants)
    if (expenses.length > 0 && categories.length > 0 && !dataLoaded) {
      console.log('Data ready, populating form...');
      const expense = expenses.find(exp => exp.expenseId === expenseIdNum);
      if (expense) {
        console.log('Found expense:', expense);
        // Find valid paidByParticipantId
        let paidByParticipantId = expense.paidById || 0;
        const validParticipantIds = participants.map(p => p.participantId);
        if (validParticipantIds.length > 0 && !validParticipantIds.includes(paidByParticipantId)) {
          // Default to current user if present, else first participant
          const currentUserParticipant = participants.find(p => p.userId === userId);
          paidByParticipantId = currentUserParticipant?.participantId || validParticipantIds[0] || 0;
        }
        setForm({
          description: expense.description,
          amount: expense.originalAmount || expense.amount,
          currency: expense.currency || preferredCurrency,
          categoryId: expense.category.categoryId,
          expenseDate: expense.expenseDate,
          paidByParticipantId,
          splitWithParticipantIds: expense.splitWith || [],
          splitEvenly: expense.splitEvenly !== false, // default to true if undefined
          customSplits: expense.customSplits || {}
        });
      } else {
        console.warn('Expense with ID', expenseIdNum, 'not found in', expenses);
      }
      setDataLoaded(true);
    }

    return () => clearTimeout(timeoutId);
  }, [expenses, categories, participants, expenseIdNum, preferredCurrency, dataLoaded, userId]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handlePaidByChange = (participantId: number) => {
    setForm(prev => ({
      ...prev,
      paidByParticipantId: participantId
    }));
  };

  const handleCurrencyChange = (currency: string) => {
    setForm(prev => ({ ...prev, currency }));
  };

  const handleParticipantToggle = (participantId: number, checked: boolean) => {
    setForm(prev => ({
      ...prev,
      splitWithParticipantIds: checked
        ? [...prev.splitWithParticipantIds, participantId]
        : prev.splitWithParticipantIds.filter(id => id !== participantId)
    }));
  };

  const handleSplitModeChange = (splitEvenly: boolean) => {
    setForm(prev => ({
      ...prev,
      splitEvenly,
      customSplits: splitEvenly ? {} : prev.customSplits
    }));
  };

  const handleCustomSplitChange = (participantId: number, amount: number) => {
    setForm(prev => {
      const newCustomSplits = { ...(prev.customSplits || {}) };
      
      if (amount > 0) {
        newCustomSplits[participantId.toString()] = amount;
      } else {
        delete newCustomSplits[participantId.toString()];
      }
      
      return {
        ...prev,
        customSplits: newCustomSplits
      };
    });
  };

  const validateForm = (): string | null => {
    if (!form.description.trim()) return 'Description is required';
    if (form.amount <= 0) return 'Amount must be greater than 0';
    if (form.categoryId === 0) return 'Please select a category';
    if (form.paidByParticipantId === 0) return 'Please select who paid';
    if (form.splitWithParticipantIds.length === 0) return 'Please select at least one participant to split with';
    
    if (!form.splitEvenly) {
      const customSplits = form.customSplits || {};
      const totalCustomSplit = Object.values(customSplits).reduce((sum, amount) => sum + amount, 0);
      if (Math.abs(totalCustomSplit - form.amount) > 0.01) {
        return 'Custom split amounts must equal the total expense amount';
      }
    }
    
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const expenseData: CreateSharedExpenseDto = {
        ...form,
        tripId
      };

      await updateSharedExpense(tripId, expenseIdNum, expenseData);
      navigate(`/expenses/${tripId}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update shared expense';
      setError(errorMessage);
      console.error('Error updating shared expense:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (participantsLoading) {
    return (
      <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
        <div className={`p-8 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          Loading participants...
        </div>
      </div>
    );
  }

  if (participantsError) {
    return (
      <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
        <div className={`max-w-2xl mx-auto p-8 rounded-lg ${theme === 'dark' ? 'bg-red-900 bg-opacity-20' : 'bg-red-50'}`}>
          <h2 className={`text-xl font-bold mb-2 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
            Warning: Could not load trip participants
          </h2>
          <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
            {participantsError}
          </p>
          <p className={`text-sm mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            The expense data below can still be edited. Participant selection may be limited.
          </p>
        </div>
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
        <div className={`p-8 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          Loading expense data...
        </div>
      </div>
    );
  }

  const selectedParticipants = participants.filter(p => 
    form.splitWithParticipantIds.includes(p.participantId)
  );

  const splitAmount = form.splitEvenly && selectedParticipants.length > 0 
    ? form.amount / selectedParticipants.length 
    : 0;

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'} min-h-screen`}>
      <div className={`max-w-4xl mx-auto ${theme === 'dark' ? 'bg-yellow-950 bg-opacity-80' : 'bg-yellow-50'} rounded-xl shadow-lg p-8`}>
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            <Users className="inline-block mr-3 mb-1" size={32} />
            Edit Shared Expense
          </h1>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Update the shared expense details and how it's split among participants
          </p>
        </div>

        {error && (
          <div className={`mb-6 p-4 rounded-lg border-l-4 border-red-500 ${
            theme === 'dark' ? 'bg-yellow-900 bg-opacity-20' : 'bg-yellow-100'} border-yellow-400`}>
            <div className="flex items-center gap-2">
              <AlertCircle className="text-red-500" size={20} />
              <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                {error}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Expense Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Description */}
            <div className="lg:col-span-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Receipt className="inline-block mr-2 mb-1" size={16} />
                Description *
              </label>
              <input
                type="text"
                name="description"
                value={form.description}
                onChange={handleInputChange}
                placeholder="Enter expense description"
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                required
              />
            </div>

            {/* Amount */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <DollarSign className="inline-block mr-2 mb-1" size={16} />
                Amount *
              </label>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleInputChange}
                step="0.01"
                min="0.01"
                placeholder="0.00"
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                required
              />
            </div>

            {/* Currency */}
            <div>
              <CurrencySelector
                value={form.currency}
                onChange={handleCurrencyChange}
                theme={theme}
              />
            </div>

            {/* Category */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Tag className="inline-block mr-2 mb-1" size={16} />
                Category *
              </label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                required
              >
                <option value={0}>Select a category</option>
                {categories.map(category => (
                  <option key={category.categoryId} value={category.categoryId}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Calendar className="inline-block mr-2 mb-1" size={16} />
                Date *
              </label>
              <input
                type="date"
                name="expenseDate"
                value={form.expenseDate}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                required
              />
            </div>
          </div>

          {/* Who Paid */}
          <div>
            <label className={`block text-sm font-medium mb-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Who paid for this expense? *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {participants.map(participant => (
                <label
                  key={participant.participantId}
                  className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                    form.paidByParticipantId === participant.participantId
                      ? theme === 'dark'
                        ? 'bg-blue-900 border-blue-500 text-blue-200'
                        : 'bg-blue-50 border-blue-500 text-blue-700'
                      : theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => handlePaidByChange(participant.participantId)}
                >
                  <input
                    type="radio"
                    name="paidByParticipantId"
                    value={participant.participantId}
                    checked={form.paidByParticipantId === participant.participantId}
                    onChange={() => {}}
                    className="sr-only"
                  />
                  <span className="font-medium">
                    {participant.userName || `User ${participant.userId}`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Split With */}
          <div>
            <label className={`block text-sm font-medium mb-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Split this expense with: *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {participants.map(participant => (
                <label
                  key={participant.participantId}
                  className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                    form.splitWithParticipantIds.includes(participant.participantId)
                      ? theme === 'dark'
                        ? 'bg-green-900 border-green-500 text-green-200'
                        : 'bg-green-50 border-green-500 text-green-700'
                      : theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.splitWithParticipantIds.includes(participant.participantId)}
                    onChange={(e) => handleParticipantToggle(participant.participantId, e.target.checked)}
                    className="sr-only"
                  />
                  <span className="font-medium">
                    {participant.userName || `User ${participant.userId}`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Split Mode */}
          {selectedParticipants.length > 0 && (
            <div>
              <label className={`block text-sm font-medium mb-4 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                How should this be split?
              </label>
              <div className="space-y-4">
                <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                  form.splitEvenly
                    ? theme === 'dark'
                      ? 'bg-blue-900 border-blue-500 text-blue-200'
                      : 'bg-blue-50 border-blue-500 text-blue-700'
                    : theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'
                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}>
                  <input
                    type="radio"
                    name="splitMode"
                    checked={form.splitEvenly}
                    onChange={() => handleSplitModeChange(true)}
                    className="sr-only"
                  />
                  <div>
                    <div className="font-medium">Split evenly</div>
                    <div className="text-sm opacity-75">
                      Each person pays {formatCurrencyAmount(splitAmount, form.currency)}
                    </div>
                  </div>
                </label>

                <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                  !form.splitEvenly
                    ? theme === 'dark'
                      ? 'bg-blue-900 border-blue-500 text-blue-200'
                      : 'bg-blue-50 border-blue-500 text-blue-700'
                    : theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'
                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}>
                  <input
                    type="radio"
                    name="splitMode"
                    checked={!form.splitEvenly}
                    onChange={() => handleSplitModeChange(false)}
                    className="sr-only"
                  />
                  <div>
                    <div className="font-medium">Custom split</div>
                    <div className="text-sm opacity-75">Specify amount for each person</div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Custom Split Details */}
          {!form.splitEvenly && selectedParticipants.length > 0 && (
            <div>
              <h3 className={`text-lg font-medium mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Custom Split Amounts
              </h3>
              <div className="space-y-3">
                {selectedParticipants.map(participant => {
                  const customSplits = form.customSplits || {};
                  const customAmount = customSplits[participant.participantId.toString()] || 0;
                  return (
                    <div key={participant.participantId} className="flex items-center gap-4">
                      <span className={`flex-1 font-medium ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {participant.userName || `User ${participant.userId}`}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {form.currency}
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={customAmount || ''}
                          onChange={(e) => handleCustomSplitChange(participant.participantId, Number(e.target.value))}
                          className={`w-24 px-3 py-2 rounded border ${
                            theme === 'dark'
                              ? 'bg-slate-700 border-slate-600 text-white'
                              : 'bg-white border-gray-300 text-gray-900'
                          } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total: {formatCurrencyAmount(
                    Object.values(form.customSplits || {}).reduce((sum, amount) => sum + amount, 0),
                    form.currency
                  )} / {formatCurrencyAmount(form.amount, form.currency)}
                </div>
              </div>
            </div>
          )}

          {/* Summary */}
          {selectedParticipants.length > 0 && (
            <div className={`p-6 rounded-lg ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'
            }`}>
              <h3 className={`text-lg font-medium mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Expense Summary
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Total Amount:
                  </span>
                  <span className={`font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {formatCurrencyAmount(form.amount, form.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Split between:
                  </span>
                  <span className={`font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {selectedParticipants.length} people
                  </span>
                </div>
                {form.splitEvenly && (
                  <div className="flex justify-between">
                    <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Amount per person:
                    </span>
                    <span className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {formatCurrencyAmount(splitAmount, form.currency)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(`/expenses/${tripId}`)}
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
              disabled={isLoading}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors btn-primary--filled ${
                isLoading
                  ? theme === 'dark'
                    ? 'bg-yellow-700 text-yellow-200 cursor-not-allowed'
                    : 'bg-yellow-300 text-yellow-700 cursor-not-allowed'
                  : theme === 'dark'
                  ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900'
                  : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
              }`}
            >
              {isLoading ? 'Updating...' : 'Update Shared Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSharedExpense;