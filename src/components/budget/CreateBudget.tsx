import React, { useState } from "react";

interface Budget {
  tripId: string | number;
  totalBudget: number;
  currency: string;
}

interface CreateBudgetProps {
  onCreate: (budget: Budget) => void;
  onUpdate: (budget: Budget) => void;
  onDelete: (tripId: string | number) => void;
  initialBudget?: Budget;
}

const CreateBudget: React.FC<CreateBudgetProps> = ({ onCreate, onUpdate, onDelete, initialBudget }) => {
  const [tripId, setTripId] = useState<string | number>(initialBudget?.tripId || "");
  const [totalBudget, setTotalBudget] = useState<number>(initialBudget?.totalBudget || 0);
  const [currency, setCurrency] = useState<string>(initialBudget?.currency || "USD");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const budget: Budget = { tripId, totalBudget, currency };
    if (initialBudget) {
      onUpdate(budget);
    } else {
      onCreate(budget);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ margin: "2rem 0" }}>
      <div>
        <label>Trip ID:</label>
        <input value={tripId} onChange={e => setTripId(e.target.value)} required />
      </div>
      <div>
        <label>Total Budget:</label>
        <input type="number" value={totalBudget} onChange={e => setTotalBudget(Number(e.target.value))} required />
      </div>
      <div>
        <label>Currency:</label>
        <select value={currency} onChange={e => setCurrency(e.target.value)}>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
        </select>
      </div>
      <button type="submit">{initialBudget ? "Update" : "Create"} Budget</button>
      {initialBudget && (
        <button type="button" onClick={() => onDelete(tripId)} style={{ marginLeft: "1rem" }}>
          Delete Budget
        </button>
      )}
    </form>
  );
};

export default CreateBudget;
