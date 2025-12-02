
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBudget } from '../../hooks/useBudget';


const EditBudget: React.FC<{ theme?: 'dark' | 'light' }> = ({ theme = 'light' }) => {
  const { tripId, budgetId } = useParams<{ tripId: string; budgetId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { fetchBudget, updateBudget, removeBudget, budget } = useBudget();
  const [form, setForm] = useState({
    totalBudget: 0,
    currency: 'EUR',
  });
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (tripId && budgetId) {
      fetchBudget(Number(tripId));
    }
  }, [tripId, budgetId, fetchBudget]);

  useEffect(() => {
    if (budget) {
      setForm({
        totalBudget: budget.totalBudget,
        currency: budget.currency || 'EUR',
      });
    }
  }, [budget]);

const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;
  setForm({
    ...form,
    [name]: name === 'totalBudget' ? Number(value) : value,
  });
};

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  await updateBudget(Number(tripId), form);
  await fetchBudget(Number(tripId));
  navigate(`/dashboard/${userId}`);
};

const handleDeleteBudget = () => setShowConfirmation(true);

const confirmDelete = async () => {
  await removeBudget(Number(tripId));
  setShowConfirmation(false);
  navigate(`/dashboard/${userId}`);
};

if (!budget) return <div className="text-center mt-10 text-gray-500">No budget found for this trip.</div>;

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Edit Budget</h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Update your trip budget and currency.</p>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Total Budget */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Total Budget</label>
              <input
                type="number"
                name="totalBudget"
                value={form.totalBudget}
                onChange={handleChange}
                placeholder="Enter your total budget"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                required
                min={0}
              />
            </div>
            {/* Currency */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Currency</label>
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                type="button"
                onClick={() => navigate(`/dashboard/${userId}`)} 
                className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${theme === 'dark' ? 'border-slate-600 text-white bg-slate-700 hover:bg-slate-600' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${theme === 'dark' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
              >
                Save
              </button>
              <button
                type="button"
                onClick={handleDeleteBudget}
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${theme === 'dark' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-red-500 text-white hover:bg-red-600'}`}
              >
                Delete Budget
              </button>
            </div>
          </form>
        </div>
        {budget && (budget.trip?.tripId === Number(tripId) || budget.tripId === Number(tripId)) && (
          <div className={`mt-8 p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}>
            <h3 className="font-bold mb-2 text-lg">Current Budget</h3>
            <div className="mb-1"><span className="font-semibold">Total:</span> {budget.totalBudget} {budget.currency}</div>
            <div className="mb-1"><span className="font-semibold">Created:</span> {budget.createdDate ? new Date(budget.createdDate).toLocaleDateString() : '-'}</div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className={`max-w-md w-full p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Delete Budget</h3>
            <p className={theme === 'dark' ? 'text-gray-300 mb-6' : 'text-gray-600 mb-6'}>
              Are you sure you want to delete this budget? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default EditBudget;
