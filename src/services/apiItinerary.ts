import { Activity, CreateActivityDto, UpdateActivityDto } from "../types/itinerary";

const API_BASE_URL = "http://localhost:8080/api/trips";

// Fetch all activities for a trip
export async function getActivities(tripId: number): Promise<Activity[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/${tripId}/activities`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch activities: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    console.log('Fetched activities:', data); // Debug log
    return data;
  } catch (error) {
    console.error('Error in getActivities:', error);
    throw error;
  }
}

// Create a new activity
export async function createActivity(tripId: number, activityData: CreateActivityDto): Promise<Activity> {
  try {
    // Transform the DTO to match backend Activity model
    const activityPayload = {
      tripId: tripId,
      name: activityData.name,
      description: activityData.description,
      date: activityData.date || null, // Convert empty string to null
      time: activityData.time || null, // Convert empty string to null
      location: activityData.location,
      estimatedCost: activityData.estimatedCost
    };

    console.log('Sending activity payload:', activityPayload); // Debug log

    const response = await fetch(`${API_BASE_URL}/${tripId}/activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(activityPayload),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(errorText || `Failed to create activity (${response.status})`);
    }
    
    const result = await response.json();
    console.log('Created activity result:', result); // Debug log
    return result;
  } catch (error) {
    console.error('Error in createActivity:', error);
    throw error;
  }
}

// Update an activity
export async function updateActivity(activityId: number, activityData: UpdateActivityDto): Promise<Activity> {
  // Transform the DTO to match backend Activity model
  const activityPayload = {
    activityId: activityId,
    tripId: activityData.tripId,
    name: activityData.name,
    description: activityData.description,
    date: activityData.date || null, // Convert empty string to null
    time: activityData.time || null, // Convert empty string to null
    location: activityData.location,
    estimatedCost: activityData.estimatedCost
  };

  const response = await fetch(`http://localhost:8080/api/activities/${activityId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activityPayload),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData || `Failed to update activity (${response.status})`;
    throw new Error(errorMessage);
  }
  
  return response.json();
}

// Delete an activity
export async function deleteActivity(activityId: number): Promise<void> {
  const response = await fetch(`http://localhost:8080/api/activities/${activityId}`, {
    method: "DELETE",
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.message || `Failed to delete activity (${response.status})`;
    throw new Error(errorMessage);
  }
}

// Extra endpoint: Fetch all activities with cost for a trip
export async function getActivitiesWithCost(tripId: number): Promise<Activity[]> {
  const response = await fetch(`${API_BASE_URL}/${tripId}/activities/with-cost`);
  if (!response.ok) throw new Error("Failed to fetch activities with cost");
  return response.json();
}