import type { Expense } from "../types/expense";
import type { ExpenseCategory } from "../types/ExpenseCategory";

const API_BASE_URL = "http://localhost:8080/api/expenses";

// Fetch all expenses for a trip
export async function getExpenses(tripId: number): Promise<Expense[]> {
  const response = await fetch(`${API_BASE_URL}/trip/${tripId}`);
  if (!response.ok) return [];
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return [];
  const text = await response.text();
  if (!text || text.trim() === "") return [];
  return JSON.parse(text);
}

// Add a new expense
export async function addExpense(tripId: number, expenseData: Omit<Expense, "expenseId" | "createdDate">): Promise<Expense> {
  const response = await fetch(`${API_BASE_URL}/trip/${tripId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Add expense error:", errorData);
    throw new Error(errorData.message || "Failed to add expense");
  }
  return response.json();
}

// Update an expense
export async function updateExpense(expenseId: number, expenseData: Partial<Expense>): Promise<Expense> {
  const response = await fetch(`${API_BASE_URL}/${expenseId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Update expense error:", errorData);
    throw new Error(errorData.message || "Failed to update expense");
  }
  return response.json();
}

// Delete an expense
export async function deleteExpense(expenseId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/${expenseId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Delete expense error:", errorData);
    throw new Error(errorData.message || "Failed to delete expense");
  }
}

// Fetch all expense categories
export async function getExpenseCategories(): Promise<ExpenseCategory[]> {
  const response = await fetch(`${API_BASE_URL}/categories`);
  if (!response.ok) return [];
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return [];
  const text = await response.text();
  if (!text || text.trim() === "") return [];
  return JSON.parse(text);
}
