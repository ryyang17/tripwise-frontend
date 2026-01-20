import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DollarSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBudget } from '../../hooks/useBudget';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';


const EditBudget: React.FC<{ theme?: 'dark' | 'light' }> = ({ theme = 'light' }) => {
  const { tripId, budgetId } = useParams<{ tripId: string; budgetId: string }>();
  const navigate = useNavigate();
  useAuth();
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
  if (fetchBudget) {
    await fetchBudget(Number(tripId));
  }
  navigate(`/dashboard`);
};

const handleDeleteBudget = () => setShowConfirmation(true);

const confirmDelete = async () => {
  await removeBudget(Number(tripId));
  if (fetchBudget) {
    await fetchBudget(Number(tripId));
  }
  setShowConfirmation(false);
  navigate(`/dashboard`);
};

if (!budget) return <div className="text-center mt-10 text-gray-500">No budget found for this trip.</div>;

  return (
    <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[var(--dark-bg)]' : 'bg-[var(--page-gradient)]'} py-12`}>
      <DeleteConfirmationModal
        isOpen={showConfirmation}
        title="Delete Budget"
        message="Are you sure you want to delete this budget? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous={true}
        theme={theme}
        onConfirm={confirmDelete}
        onCancel={() => setShowConfirmation(false)}
      />
      <div className="w-full max-w-2xl mx-auto p-8 rounded-2xl shadow-lg" style={{ background: theme === 'dark' ? 'var(--dark-bg-secondary)' : 'var(--surface-color)', border: `1.5px solid ${theme === 'dark' ? 'var(--dark-border)' : 'var(--border-color)'}` }}>
        <div className="mb-8 flex items-center gap-3">
          <div style={{ background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)', borderRadius: '12px', padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(250, 169, 53, 0.18)' }}>
            <DollarSign size={32} color="#fff" />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-1" style={{ color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>Edit Budget</h2>
            <p className="text-base" style={{ color: theme === 'dark' ? 'var(--dark-text-secondary)' : 'var(--text-color)' }}>Update your trip budget and currency.</p>
          </div>
        </div>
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
                className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--secondary-color)] ${theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] border-[var(--dark-border)] text-white placeholder-gray-400' : 'bg-white border-[var(--border-color)] text-gray-900 placeholder-gray-500'}`}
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
                className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--secondary-color)] ${theme === 'dark' ? 'bg-[var(--dark-bg-tertiary)] border-[var(--dark-border)] text-white' : 'bg-white border-[var(--border-color)] text-gray-900'}`}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                type="button"
                onClick={() => navigate(`/dashboard`)}
                className="flex-1 btn-primary btn-primary--outline"
                style={{
                  minWidth: 120,
                  color: theme === 'dark' ? '#e5e7eb' : '#0b2727',
                  borderColor: theme === 'dark' ? 'rgba(250, 169, 53, 0.5)' : '#d0d0d0'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 btn-primary btn-primary--filled"
                style={{ minWidth: 120 }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={handleDeleteBudget}
                className="flex-1 btn-primary"
                style={{ minWidth: 120, background: '#ef4444', color: '#fff', border: 'none' }}
              >
                Delete Budget
              </button>
            </div>
          </form>
          {budget && (budget.trip?.tripId === Number(tripId) || budget.tripId === Number(tripId)) && (
            <div className="w-full max-w-2xl mx-auto mt-8 p-6 rounded-xl" style={{ background: theme === 'dark' ? 'var(--orange-accent)' : 'var(--orange-light)', color: theme === 'dark' ? '#fff' : 'var(--heading-color)' }}>
              <h3 className="font-bold mb-2 text-lg">Current Budget</h3>
              <div className="mb-1"><span className="font-semibold">Total:</span> {budget.totalBudget} {budget.currency}</div>
              <div className="mb-1"><span className="font-semibold">Created:</span> {budget.createdDate ? new Date(budget.createdDate).toLocaleDateString() : '-'}</div>
            </div>
          )}
        </div>
      </div>
  );
};
export default EditBudget;
