import { CreateSharedExpenseDto } from '../types';
import { apiFetch } from './apiService';

const API_BASE_URL = '/api/trips';

// Shared Expenses API functions

// Get shared expenses for a trip
export async function getSharedExpenses(tripId: number): Promise<any[]> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/shared-expenses`);
  if (!response.ok) throw new Error("Failed to fetch shared expenses");
  return response.json();
}

// Create a shared expense
export async function createSharedExpense(tripId: number, expenseData: CreateSharedExpenseDto): Promise<any> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/shared-expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create shared expense");
  }
  return response.json();
}

// Update a shared expense
export async function updateSharedExpense(tripId: number, expenseId: number, expenseData: CreateSharedExpenseDto): Promise<any> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/shared-expenses/${expenseId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to update shared expense");
  }
  return response.json();
}
