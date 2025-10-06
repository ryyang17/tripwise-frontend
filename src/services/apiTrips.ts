import { Trip, CreateTripDto, UpdateTripDto } from "../types";

export const API_BASE_URL = "http://localhost:8080/api/trips";

// Fetch all trips
export async function getTrips(userId: number): Promise<Trip[]> {
  const response = await fetch(`${API_BASE_URL}?userId=${userId}`);
  if (!response.ok) throw new Error("Failed to fetch trips");
  return response.json();
}

// Create a new trip
export async function createTrip(tripData: CreateTripDto): Promise<Trip> {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tripData),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create trip");
  }
  return response.json();
}

// Update a trip
export async function updateTrip(tripId: number, tripData: UpdateTripDto): Promise<Trip> {
  const response = await fetch(`${API_BASE_URL}/${tripId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tripData),
  });
  if (!response.ok) throw new Error("Failed to update trip");
  return response.json();
}

// Delete a trip
export async function deleteTrip(tripId: number): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/${tripId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete trip");
  return true;
}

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
