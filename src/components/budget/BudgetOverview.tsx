
import React from "react";

interface Budget {
  tripId: string | number;
  totalBudget: number;
  currency: string;
}

interface Trip {
  id: string | number;
  name: string;
}

interface BudgetOverviewProps {
  trips: Trip[];
  budgets: Budget[];
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ trips, budgets }) => {
  return (
    <div>
      <h2>Trip Budgets Overview</h2>
      <ul>
        {trips.map(trip => {
          const budget = budgets.find(b => b.tripId === trip.id);
          return (
            <li key={trip.id} style={{ marginBottom: '1rem' }}>
              <strong>{trip.name}</strong>: {budget ? `${budget.totalBudget} ${budget.currency}` : "No budget set"}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default BudgetOverview;