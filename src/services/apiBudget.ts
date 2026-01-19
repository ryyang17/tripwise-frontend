import type { Budget, CreateBudgetDto, UpdateBudgetDto } from "../types/Budget";
import { apiFetch } from './apiService';
const API_HOST = process.env.REACT_APP_API_URL || 'https://tripwise-8w47.onrender.com';
const API_BASE_URL = `${API_HOST}/api/trips`;

// Fetch budget for a trip
export async function getBudget(tripId: number): Promise<Budget | null> {
	const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`);
	if (!response.ok) return null;
	
	// Check if response has content before parsing JSON
	const contentType = response.headers.get("content-type");
	if (!contentType || !contentType.includes("application/json")) {
		return null;
	}
	
	const text = await response.text();
	if (!text || text.trim() === '') {
		return null;
	}
	
	return JSON.parse(text);
}

// Add budget to a trip
export async function addBudget(tripId: number, budgetData: CreateBudgetDto): Promise<Budget> {
	const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(budgetData),
	});
	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		console.error("Add budget error:", errorData);
		throw new Error(errorData.message || "Failed to add budget");
	}
	return response.json();
}

// Update budget for a trip
export async function updateBudget(tripId: number, budgetData: UpdateBudgetDto): Promise<Budget> {
	const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(budgetData),
	});
	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		console.error("Update budget error:", errorData);
		throw new Error(errorData.message || "Failed to update budget");
	}
	return response.json();
}

// Remove budget from a trip
export async function removeBudget(tripId: number): Promise<boolean> {
	const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`, {
		method: "DELETE" });
	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		console.error("Delete budget error:", errorData);
		throw new Error(errorData.message || "Failed to delete budget");
	}
	return true;
}
