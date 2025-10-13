import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useBudget } from "../../hooks/useBudget";

interface CreateBudgetProps {
  theme?: 'dark' | 'light';
}

const CreateBudget: React.FC<CreateBudgetProps> = ({ theme = 'light' }) => {
  const { tripId: routeTripId } = useParams();
  const tripId = Number(routeTripId);
  const navigate = useNavigate();
    const { budget, addBudget, updateBudget, fetchBudget } = useBudget();
    const [totalBudget, setTotalBudget] = useState<number>(0);
    const [currency, setCurrency] = useState<string>("USD");

    React.useEffect(() => {
      fetchBudget(tripId);
    }, [tripId, fetchBudget]);

    React.useEffect(() => {
      if (budget && !Array.isArray(budget) && budget.tripId === tripId) {
        setTotalBudget(budget.totalBudget || 0);
        setCurrency(budget.currency || "USD");
      } else {
        setTotalBudget(0);
        setCurrency("USD");
      }
    }, [budget, tripId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (budget && !Array.isArray(budget)) {
      await updateBudget(budget.budgetId, { totalBudget, currency });
    } else {
      await addBudget(tripId, { totalBudget, currency });
    }
    await fetchBudget(tripId);
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-2xl mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="mb-8">
          <h2 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Budget Setup</h2>
          <p className={`mb-8 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Stel hier het budget in voor je trip.</p>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Trip ID</label>
              <input
                type="text"
                value={tripId}
                disabled
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                required
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Totaal Budget</label>
              <input
                type="number"
                value={totalBudget}
                onChange={e => setTotalBudget(Number(e.target.value))}
                placeholder="Voer het totale budget in"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
                required
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Valuta</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus-border-transparent transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                type="button"
                onClick={() => navigate("/budget")}
                className={`flex-1 px-6 py-3 border rounded-lg transition-colors ${theme === 'dark' ? 'border-slate-600 text-white bg-slate-700 hover:bg-slate-600' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
              >
                Back to Overview
              </button>
              <button
                type="submit"
                className={`flex-1 px-6 py-3 rounded-lg transition-colors ${theme === 'dark' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
              >
                {budget ? "Update" : "Create"} Budget
              </button>
            </div>
          </form>
          {budget && !Array.isArray(budget) && (
            <div className={`mt-8 p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}>
              <h3 className="font-bold mb-2">Huidig Budget</h3>
              <div><span className="font-semibold">Totaal:</span> {budget.totalBudget} {budget.currency}</div>
              <div><span className="font-semibold">Aangemaakt op:</span> {budget.createdDate ? new Date(budget.createdDate).toLocaleDateString() : '-'}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateBudget;
