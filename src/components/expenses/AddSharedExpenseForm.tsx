import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Users, DollarSign, Calendar, Tag, Receipt } from 'lucide-react';
import { useExpenseCategory } from '../../hooks/useExpenseCategory';
import { useCurrency } from '../../hooks/useCurrency';
import { useTripParticipants } from '../../hooks/useTrip';
import { CreateSharedExpenseDto } from '../../types';
import { createSharedExpense } from '../../services/apiTrips';
import CurrencySelector from '../common/CurrencySelector';

interface AddSharedExpenseFormProps {
  theme: 'dark' | 'light';
  onSuccess?: () => void;
  onCancel?: () => void;
}

const AddSharedExpenseForm: React.FC<AddSharedExpenseFormProps> = ({ theme, onSuccess, onCancel }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const { participants, loading: participantsLoading, error: participantsError } = useTripParticipants(tripId);
  const { categories, fetchActiveCategories } = useExpenseCategory();
  const { 
    preferredCurrency, 
    formatCurrency: formatCurrencyAmount
  } = useCurrency();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [form, setForm] = useState<Omit<CreateSharedExpenseDto, 'tripId'>>({
    description: '',
    amount: 0,
    currency: preferredCurrency,
    categoryId: 0,
    expenseDate: new Date().toISOString().split('T')[0],
    paidByParticipantId: 0, // Updated field name
    splitWithParticipantIds: [], // Updated field name
    splitEvenly: true,
    customSplits: []
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchActiveCategories();
      } catch (err) {
        setError('Failed to load expense categories');
        console.error('Error loading categories:', err);
      }
    };
    loadData();
  }, [fetchActiveCategories]);

  // Debug logging
  useEffect(() => {
    console.log('AddSharedExpenseForm - tripId:', tripId);
    console.log('AddSharedExpenseForm - participants:', participants);
    console.log('AddSharedExpenseForm - participantsLoading:', participantsLoading);
    console.log('AddSharedExpenseForm - participantsError:', participantsError);
  }, [tripId, participants, participantsLoading, participantsError]);

  const handleInputChange = (field: string, value: any) => {
    console.log('handleInputChange:', field, value);
    setForm(prev => {
      const newForm = { ...prev, [field]: value };
      console.log('New form state:', newForm);
      return newForm;
    });
    setError(null);
  };

  const handleParticipantToggle = (participantId: number) => {
    if (!participantId) {
      console.warn('handleParticipantToggle called with invalid participantId:', participantId);
      return; // Safety check
    }
    
    console.log('Toggling participant:', participantId, 'Current splitWithParticipantIds:', form.splitWithParticipantIds);
    
    setForm(prev => {
      const newSplitWith = prev.splitWithParticipantIds.includes(participantId)
        ? prev.splitWithParticipantIds.filter(id => id !== participantId)
        : [...prev.splitWithParticipantIds, participantId];
      
      console.log('New splitWithParticipantIds:', newSplitWith);
      
      // Update custom splits when participants change
      let newCustomSplits = prev.customSplits || [];
      if (newSplitWith.includes(participantId) && !prev.splitWithParticipantIds.includes(participantId)) {
        // Add new participant to custom splits
        newCustomSplits = [...newCustomSplits, { participantId, amount: 0 }];
      } else if (!newSplitWith.includes(participantId)) {
        // Remove participant from custom splits
        newCustomSplits = newCustomSplits.filter(split => split.participantId !== participantId);
      }
      
      return {
        ...prev,
        splitWithParticipantIds: newSplitWith,
        customSplits: newCustomSplits
      };
    });
  };

  const handleCustomSplitChange = (participantId: number, amount: number) => {
    setForm(prev => {
      const newCustomSplits = prev.customSplits?.map(split => 
        split.participantId === participantId 
          ? { ...split, amount }
          : split
      ) || [];
      
      return {
        ...prev,
        customSplits: newCustomSplits
      };
    });
  };

  const getTotalCustomSplits = (): number => {
    return form.customSplits?.reduce((sum, split) => sum + split.amount, 0) || 0;
  };

  const getRemainingAmount = (): number => {
    return form.amount - getTotalCustomSplits();
  };

  const handleSelectAllParticipants = () => {
    // Filter out invalid participant IDs - use 'id' field from backend
    const allIds = participants
      .filter(p => p && ((p as any).participantId || (p as any).id))
      .map((p: any) => p.participantId || p.id);
    
    setForm(prev => ({
      ...prev,
      splitWithParticipantIds: prev.splitWithParticipantIds.length === allIds.length ? [] : allIds
    }));
  };

  const validateForm = (): string | null => {
    if (!form.description.trim()) return 'Description is required';
    if (form.amount <= 0) return 'Amount must be greater than 0';
    if (!form.categoryId) return 'Please select a category';
    if (!form.paidByParticipantId) return 'Please select who paid';
    if (form.splitWithParticipantIds.length === 0) return 'Please select at least one person to split with';
    
    // Validate custom splits
    if (!form.splitEvenly) {
      const totalCustomSplits = getTotalCustomSplits();
      if (Math.abs(totalCustomSplits - form.amount) > 0.01) {
        return `Custom splits (${formatCurrencyAmount(totalCustomSplits, form.currency)}) must equal the total amount (${formatCurrencyAmount(form.amount, form.currency)})`;
      }
      
      // Check if any selected participant has zero or negative amount
      const invalidSplits = form.customSplits?.filter(split => 
        form.splitWithParticipantIds.includes(split.participantId) && split.amount <= 0
      );
      if (invalidSplits && invalidSplits.length > 0) {
        return 'All selected participants must have an amount greater than 0';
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

      await createSharedExpense(tripId, expenseData);
      
      // Reset form
      setForm({
        description: '',
        amount: 0,
        currency: preferredCurrency,
        categoryId: 0,
        expenseDate: new Date().toISOString().split('T')[0],
        paidByParticipantId: 0,
        splitWithParticipantIds: [],
        splitEvenly: true,
        customSplits: []
      });

      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create shared expense');
    } finally {
      setIsLoading(false);
    }
  };

  const splitAmount = form.splitWithParticipantIds.length > 0 ? form.amount / form.splitWithParticipantIds.length : 0;

  // Show loading state while participants are being fetched
  if (participantsLoading) {
    return (
      <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p>Loading trip participants...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error if participants failed to load
  if (participantsError) {
    return (
      <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
        <div className="text-center py-8">
          <p className="text-red-500 mb-4">Failed to load trip participants: {participantsError}</p>
          <p className="text-sm text-gray-500 mb-4">
            Make sure your backend is running and the trip has participants.
          </p>
          {onCancel && (
            <button
              onClick={onCancel}
              className={`px-6 py-3 rounded-lg font-medium ${
                theme === 'dark' 
                  ? 'bg-gray-600 text-white hover:bg-gray-700' 
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show message if no participants found
  if (!participants || participants.length === 0) {
    return (
      <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
        <div className="text-center py-8">
          <Users className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-semibold mb-2">No Trip Participants Found</h3>
          <p className="text-gray-500 mb-4">
            This trip doesn't have any participants yet. You need to add participants before creating shared expenses.
          </p>
          <p className="text-sm text-gray-400 mb-4">
            Trip ID: {tripId}
          </p>
          {onCancel && (
            <button
              onClick={onCancel}
              className={`px-6 py-3 rounded-lg font-medium ${
                theme === 'dark' 
                  ? 'bg-gray-600 text-white hover:bg-gray-700' 
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto p-6 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-lg shadow-lg`}>
      <div className="flex items-center mb-6">
        <Users className="mr-3 text-green-500" size={28} />
        <h2 className="text-2xl font-bold">Add Shared Expense</h2>
      </div>

      <div className={`mb-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'}`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          Add a new expense to your trip. Select who paid, who should share the cost, and whether to split the amount evenly. Everyone selected will have their share calculated automatically.
        </p>
      </div>

      {/* Debug info - remove in production */}
      <div className={`mb-4 p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} text-xs`}>
        <p><strong>Debug Info:</strong></p>
        <p>Trip ID: {tripId}</p>
        <p>Participants loaded: {participants.length}</p>
        <p>Current form.paidByParticipantId: {form.paidByParticipantId}</p>
        <p>Current form.splitWithParticipantIds: [{form.splitWithParticipantIds.join(', ')}]</p>
        <details>
          <summary>Participants Data:</summary>
          <pre>{JSON.stringify(participants, null, 2)}</pre>
        </details>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">
            <Receipt className="inline mr-2" size={16} />
            Description
          </label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            placeholder="Enter expense description"
            required
          />
        </div>

        {/* Amount and Currency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              <DollarSign className="inline mr-2" size={16} />
              Amount
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.amount || ''}
              onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
              className={`w-full p-3 border rounded-lg ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              placeholder="0.00"
              required
            />
          </div>
          <div>
            
            <CurrencySelector
              value={form.currency}
              onChange={(currency: string) => handleInputChange('currency', currency)}
              theme={theme}
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-2">
            <Tag className="inline mr-2" size={16} />
            Category
          </label>
          <select
            value={form.categoryId}
            onChange={(e) => handleInputChange('categoryId', parseInt(e.target.value))}
            className={`w-full p-3 border rounded-lg ${
              theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            required
          >
            <option value={0}>Select a category</option>
            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.categoryName}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium mb-2">
            <Calendar className="inline mr-2" size={16} />
            Date
          </label>
          <input
            type="date"
            value={form.expenseDate}
            onChange={(e) => handleInputChange('expenseDate', e.target.value)}
            className={`w-full p-3 border rounded-lg ${
              theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            required
          />
        </div>

        {/* Paid By */}
        <div>
          <label className="block text-sm font-medium mb-2">Paid By</label>
          <select
            value={form.paidByParticipantId}
            onChange={(e) => handleInputChange('paidByParticipantId', parseInt(e.target.value))}
            className={`w-full p-3 border rounded-lg ${
              theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            required
          >
            <option value={0}>Select who paid</option>
            {participants.map((participant: any) => {
              // Add safety check for participant data - use both possible field names
              const participantId = participant.participantId || participant.id;
              if (!participant || typeof participant !== 'object' || !participantId) {
                console.warn('Invalid participant data:', participant);
                return null;
              }
              
              return (
                <option key={participantId} value={participantId}>
                  {participant.userName || `User ${participant.userId}` || 'Unknown User'} ({participant.userEmail || participant.role || 'No email'})
                </option>
              );
            })}
          </select>
        </div>

        {/* Split With */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium">Split With</label>
            <div className="flex space-x-2">
              {!form.splitEvenly && form.splitWithParticipantIds.length > 0 && getRemainingAmount() > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    // Auto-fill the remaining amount to the last selected participant
                    const lastParticipantId = form.splitWithParticipantIds[form.splitWithParticipantIds.length - 1];
                    if (lastParticipantId) {
                      const currentAmount = form.customSplits?.find(s => s.participantId === lastParticipantId)?.amount || 0;
                      handleCustomSplitChange(lastParticipantId, currentAmount + getRemainingAmount());
                    }
                  }}
                  className="text-xs text-blue-500 hover:text-blue-700 font-medium"
                >
                  Auto-fill remaining
                </button>
              )}
              <button
                type="button"
                onClick={handleSelectAllParticipants}
                className="text-sm text-blue-500 hover:text-blue-700 font-medium"
              >
                {form.splitWithParticipantIds.length === participants.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
          </div>
          <div className={`border rounded-lg p-4 space-y-2 ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
            {participants.map((participant: any) => {
              // Add safety check for participant data - use both possible field names
              const participantId = participant.participantId || participant.id;
              if (!participant || typeof participant !== 'object' || !participantId) {
                console.warn('Invalid participant data:', participant);
                return null;
              }
              
              const isSelected = form.splitWithParticipantIds.includes(participantId);
              const customSplit = form.customSplits?.find(split => split.participantId === participantId);
              
              return (
                <div key={participantId} className="space-y-2">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleParticipantToggle(participantId)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="flex-1">{participant.userName || `User ${participant.userId}` || 'Unknown User'}</span>
                    <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {participant.userEmail || participant.role || 'No email'}
                    </span>
                    {isSelected && form.splitEvenly && (
                      <span className="text-sm font-medium text-green-600">
                        {formatCurrencyAmount(splitAmount, form.currency)}
                      </span>
                    )}
                  </label>
                  
                  {/* Custom split input when not splitting evenly */}
                  {isSelected && !form.splitEvenly && (
                    <div className="ml-7 flex items-center space-x-2">
                      <span className="text-sm font-medium">Amount:</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={form.amount}
                        value={customSplit?.amount || 0}
                        onChange={(e) => handleCustomSplitChange(participantId, parseFloat(e.target.value) || 0)}
                        className={`w-24 p-2 border rounded ${
                          theme === 'dark' 
                            ? 'bg-gray-600 border-gray-500 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                        placeholder="0.00"
                      />
                      <span className="text-sm text-gray-500">{form.currency}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Split Evenly */}
        <div>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.splitEvenly}
              onChange={(e) => {
                const splitEvenly = e.target.checked;
                setForm(prev => ({
                  ...prev,
                  splitEvenly,
                  // Reset custom splits when switching to even split
                  customSplits: splitEvenly ? [] : prev.customSplits?.map(split => ({ ...split, amount: 0 })) || []
                }));
              }}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium">Split Evenly</span>
          </label>
          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            When checked, the expense will be split equally among selected participants. When unchecked, you can specify custom amounts for each participant.
          </p>
        </div>

        {/* Summary */}
        {form.splitWithParticipantIds.length > 0 && form.amount > 0 && (
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h3 className="font-medium mb-2">Split Summary</h3>
            <p className="text-sm">
              Total: {formatCurrencyAmount(form.amount, form.currency)} split among {form.splitWithParticipantIds.length} {form.splitWithParticipantIds.length === 1 ? 'person' : 'people'}
            </p>
            {form.splitEvenly ? (
              <p className="text-sm">
                Each person pays: {formatCurrencyAmount(splitAmount, form.currency)}
              </p>
            ) : (
              <div className="space-y-1">
                <p className="text-sm">
                  Custom splits total: {formatCurrencyAmount(getTotalCustomSplits(), form.currency)}
                </p>
                <p className={`text-sm ${getRemainingAmount() === 0 ? 'text-green-600' : getRemainingAmount() > 0 ? 'text-orange-600' : 'text-red-600'}`}>
                  Remaining: {formatCurrencyAmount(getRemainingAmount(), form.currency)}
                </p>
                {getRemainingAmount() !== 0 && (
                  <p className="text-xs text-orange-500">
                    {getRemainingAmount() > 0 ? 'Add more to splits' : 'Total splits exceed expense amount'}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Form Actions */}
        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {isLoading ? 'Creating...' : 'Add Shared Expense'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className={`px-6 py-3 rounded-lg font-medium ${
                theme === 'dark' 
                  ? 'bg-gray-600 text-white hover:bg-gray-700' 
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddSharedExpenseForm;