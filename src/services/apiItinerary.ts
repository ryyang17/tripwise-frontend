import { Activity, CreateActivityDto, UpdateActivityDto } from "../types/itinerary";

const API_BASE_URL = "http://localhost:8080/api/trips";

// Fetch all activities for a trip
export async function getActivities(tripId: number): Promise<Activity[]> {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/activities`);
  if (!response.ok) throw new Error("Failed to fetch activities");
  return response.json();
}

// Create a new activity
export async function createActivity(tripId: number, activityData: CreateActivityDto): Promise<Activity> {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/activities`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activityData),
  });
  if (!response.ok) throw new Error("Failed to create activity");
  return response.json();
}

// Update an activity
export async function updateActivity(activityId: number, activityData: UpdateActivityDto): Promise<Activity> {
  const response = await fetch(`${API_BASE_URL}/activities/${activityId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activityData),
  });
  if (!response.ok) throw new Error("Failed to update activity");
  return response.json();
}

// Delete an activity
export async function deleteActivity(activityId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/activities/${activityId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete activity");
}

// Extra endpoint: Fetch all activities with cost for a trip
export async function getActivitiesWithCost(tripId: number): Promise<Activity[]> {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/activities/with-cost`);
  if (!response.ok) throw new Error("Failed to fetch activities with cost");
  return response.json();
}