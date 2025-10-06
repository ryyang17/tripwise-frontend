import { Budget, UpdateBudgetDto } from "../types/BudgetOverview";

export const API_BASE_URL = "http://localhost:8080/api";

export async function getBudgetByTrip(tripId: number): Promise<{ totalBudget: number; currency: string }> {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/budget`);
  if (!response.ok) throw new Error("Failed to fetch budget");
  return response.json();
}

export async function setBudgetForTrip(tripId: number, budgetData: { totalBudget: number; currency: string }): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/budget`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(budgetData),
  });
  if (!response.ok) throw new Error("Failed to set budget");
}

export async function updateBudget(budgetId: number, budgetData: UpdateBudgetDto): Promise<Budget> {
  const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(budgetData),
  });
  if (!response.ok) throw new Error("Failed to update budget");
  return response.json();
}

export async function deleteBudget(budgetId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete budget");
}