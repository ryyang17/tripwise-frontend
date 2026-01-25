import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBudget } from '../../hooks/useBudget';

type CreateBudgetProps = {
  theme?: 'light' | 'dark';
};

const CreateBudget: React.FC<CreateBudgetProps> = ({ theme = 'light' }) => {
  const { tripId: routeTripId } = useParams();
  const tripId = Number(routeTripId);
  const navigate = useNavigate();
  useAuth();
  const { budget, addBudget, updateBudget, fetchBudget } = useBudget();

  const [totalBudget, setTotalBudget] = useState<number>(0);
  const [currency, setCurrency] = useState<string>('USD');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (fetchBudget) fetchBudget(tripId);
  }, [tripId, fetchBudget]);

  useEffect(() => {
    if (budget) {
      setTotalBudget(budget.totalBudget ?? 0);
      setCurrency(budget.currency ?? 'USD');
    }
  }, [budget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { totalBudget, currency };
      const budgetTripId = budget?.trip?.tripId ?? budget?.tripId;
      if (budget && budgetTripId === tripId && updateBudget) {
        await updateBudget(tripId, payload);
      } else if (addBudget) {
        await addBudget(tripId, payload);
      }
      if (fetchBudget) await fetchBudget(tripId);
      navigate('/dashboard');
    } catch (err) {
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 16 }}>
      <h2>Budget Setup</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Total Budget</label>
          <input
            type="number"
            name="totalBudget"
            value={totalBudget}
            onChange={(e) => setTotalBudget(Number(e.target.value))}
            required
            min={0}
          />
        </div>
        <div>
          <label>Currency</label>
          <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (budget ? 'Update' : 'Create')} Budget
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBudget;
