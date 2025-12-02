
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from '../../context/AuthContext';
import { useBudget } from "../../hooks/useBudget";
import { Theme } from "../../types";

interface CreateBudgetProps {
  theme?: Theme;
}

const CreateBudget: React.FC<CreateBudgetProps> = ({ theme = 'light' }) => {
  const { tripId: routeTripId } = useParams();
  const tripId = Number(routeTripId);
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.userId;
  const { budget, addBudget, updateBudget, fetchBudget } = useBudget();
  const [form, setForm] = useState<{ totalBudget?: number; currency?: string }>({
    totalBudget: 0,
    currency: 'USD',
  });
 
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchBudget(tripId);
  }, [tripId, fetchBudget]);

  useEffect(() => {
    if (budget) {
      const budgetTripId = budget.trip?.tripId || budget.tripId;
      if (budgetTripId === tripId) {
        setForm({
          totalBudget: budget.totalBudget,
          currency: budget.currency || 'USD',
        });
      }
    }
  }, [budget, tripId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === 'totalBudget' ? Number(value) : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const budgetTripId = budget?.trip?.tripId || budget?.tripId;
      if (budget && budgetTripId === tripId) {
        await updateBudget(tripId, {
          totalBudget: form.totalBudget ?? 0,
          currency: form.currency ?? 'USD',
        });
      } else {
        await addBudget(tripId, {
          totalBudget: form.totalBudget ?? 0,
          currency: form.currency ?? 'USD',
        });
      }
      await fetchBudget(tripId);
      navigate(`/dashboard/${userId}`);
    } catch (error) {
      console.error('Error saving budget:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Budget Setup</h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Set your trip budget and currency.</p>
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
                disabled={submitLoading}
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                  submitLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : theme === 'dark' 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {submitLoading
                  ? "Saving..."
                  : ((budget && ((budget.trip?.tripId ?? budget.tripId) === tripId))
                      ? "Update"
                      : "Create")
                } Budget
              </button>
            </div>
          </form>
          {submitLoading && <div className="mt-4 text-center text-gray-500">Saving...</div>}
        </div>
        {budget && (budget.trip?.tripId === tripId || budget.tripId === tripId) && (
          <div className={`mt-8 p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}>
            <h3 className="font-bold mb-2 text-lg">Current Budget</h3>
            <div className="mb-1"><span className="font-semibold">Total:</span> {budget.totalBudget} {budget.currency}</div>
            <div className="mb-1"><span className="font-semibold">Created:</span> {budget.createdDate ? new Date(budget.createdDate).toLocaleDateString() : '-'}</div>
            <button
              className={`mt-4 px-6 py-3 rounded-lg transition-colors ${theme === 'dark' ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-500 text-white hover:bg-green-600'}`}
              onClick={() => navigate(`/trips/${tripId}/budget/${budget.budgetId}/edit`)}
            >
              Edit Budget
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateBudget;
