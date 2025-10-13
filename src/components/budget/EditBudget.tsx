import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBudget } from '../../hooks/useBudget';
import { Budget } from '../../types/BudgetOverview';

const EditBudget: React.FC = () => {
  const { tripId, budgetId } = useParams<{ tripId: string; budgetId: string }>();
  const navigate = useNavigate();
  const { fetchBudget, updateBudget, budget } = useBudget();
  const [form, setForm] = useState({
    totalBudget: 0,
    currency: 'EUR',
  });

  useEffect(() => {
    if (tripId) {
      fetchBudget(Number(tripId));
    }
  }, [tripId, fetchBudget]);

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
    if (tripId) {
      await updateBudget(Number(tripId), form);
      navigate(`/trips/${tripId}`);
    }
  };

  if (!budget) return <div>Loading...</div>;

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Bewerk Budget</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Totaal Budget</label>
          <input
            type="number"
            name="totalBudget"
            value={form.totalBudget}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Valuta</label>
          <select
            name="currency"
            value={form.currency}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          >
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Opslaan
        </button>
      </form>
    </div>
  );
};

export default EditBudget;
