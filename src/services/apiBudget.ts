import { Budget, CreateBudgetDto, UpdateBudgetDto } from '../types/BudgetOverview';

const API_BASE_URL = "http://localhost:8080/api/trips";

export async function getBudget(tripId: number): Promise<Budget | null> {
	const response = await fetch(`${API_BASE_URL}/${tripId}/budget`);
	if (!response.ok) throw new Error("Failed to fetch budget");
	const data = await response.json();
	// Backend geeft null of object terug
	return data ?? null;
}

export async function createBudget(tripId: number, budget: CreateBudgetDto): Promise<Budget> {
	const response = await fetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(budget),
	});
	if (!response.ok) throw new Error("Failed to create budget");
	return response.json();
}

export async function updateBudget(tripId: number, budget: UpdateBudgetDto): Promise<Budget> {
	const response = await fetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(budget),
	});
	if (!response.ok) throw new Error("Failed to update budget");
	return response.json();
}

export async function deleteBudget(tripId: number): Promise<void> {
	const response = await fetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "DELETE"
	});
	if (!response.ok) throw new Error("Failed to delete budget");
}
