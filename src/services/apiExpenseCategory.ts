import { ExpenseCategory } from '../types/ExpenseCategory';
import { apiFetch } from './apiService';

const API_HOST = process.env.REACT_APP_API_URL || 'https://tripwise-8w47.onrender.com';
const API_BASE_URL = `${API_HOST}/api/categories`;

// Get all categories
export async function getAllCategories(): Promise<ExpenseCategory[]> {
  const response = await apiFetch(`${API_BASE_URL}`);
  if (!response.ok) return [];
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return [];
  const text = await response.text();
  if (!text || text.trim() === "") return [];
  return JSON.parse(text);
}

// Get only active categories
export async function getActiveCategories(): Promise<ExpenseCategory[]> {
  const response = await apiFetch(`${API_BASE_URL}/active`);
  if (!response.ok) return [];
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return [];
  const text = await response.text();
  if (!text || text.trim() === "") return [];
  return JSON.parse(text);
}

// Get category by ID
export async function getCategoryById(id: number): Promise<ExpenseCategory | null> {
  const response = await apiFetch(`${API_BASE_URL}/${id}`);
  if (!response.ok) return null;
  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) return null;
  const text = await response.text();
  if (!text || text.trim() === "") return null;
  return JSON.parse(text);
}

// Create new category
export async function createCategory(category: Omit<ExpenseCategory, "categoryId" | "createdDate">): Promise<ExpenseCategory> {
  const response = await apiFetch(`${API_BASE_URL}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(category),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Create category error:", errorData);
    throw new Error(errorData.message || "Failed to create category");
  }
  return response.json();
}

// Update category
export async function updateCategory(id: number, categoryDetails: Partial<ExpenseCategory>): Promise<ExpenseCategory> {
  const response = await apiFetch(`${API_BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(categoryDetails),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Update category error:", errorData);
    throw new Error(errorData.message || "Failed to update category");
  }
  return response.json();
}

// Soft delete (deactivate) category
export async function deactivateCategory(id: number): Promise<string> {
  const response = await apiFetch(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Deactivate category error:", errorData);
    throw new Error(errorData.message || "Failed to deactivate category");
  }
  return response.text();
}

// Hard delete (permanent) category
export async function hardDeleteCategory(id: number): Promise<string> {
  const response = await apiFetch(`${API_BASE_URL}/${id}/hard`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Hard delete category error:", errorData);
    throw new Error(errorData.message || "Failed to hard delete category");
  }
  return response.text();
}
