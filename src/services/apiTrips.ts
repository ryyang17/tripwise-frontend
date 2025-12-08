import { Trip, CreateTripDto, UpdateTripDto, TripParticipant, CreateSharedExpenseDto } from "../types";
import { getAllUsers } from './apiUser';
import { apiFetch } from './apiService';

// Use relative path to avoid double-prefixing /api if REACT_APP_API_URL already includes it
export const API_BASE_URL = '/api/trips';

// Fetch all trips
export async function getTrips(userId: number): Promise<Trip[]> {
  const response = await apiFetch(`${API_BASE_URL}?userId=${userId}`);
  if (!response.ok) throw new Error("Failed to fetch trips");
  return response.json();
}

// Fetch a single trip by ID
export async function getTripById(tripId: number): Promise<Trip> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}`);
  if (!response.ok) throw new Error("Failed to fetch trip");
  return response.json();
}

// Create a new trip
export async function createTrip(tripData: CreateTripDto): Promise<Trip> {
  const response = await apiFetch(API_BASE_URL, {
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
  const response = await apiFetch(`${API_BASE_URL}/${tripId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tripData),
  });
  if (!response.ok) throw new Error("Failed to update trip");
  return response.json();
}

// Delete a trip
export async function deleteTrip(tripId: number): Promise<boolean> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete trip");
  return true;
}

export async function getBudgetByTrip(tripId: number): Promise<{ totalBudget: number; currency: string }> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`);
  if (!response.ok) throw new Error("Failed to fetch budget");
  return response.json();
}

export async function setBudgetForTrip(tripId: number, budgetData: { totalBudget: number; currency: string }): Promise<void> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/budget`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(budgetData),
  });
  if (!response.ok) throw new Error("Failed to set budget");
}

// Trip Participants API functions

// Get participants for a trip
export async function getTripParticipants(tripId: number): Promise<TripParticipant[]> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/participants`);
  if (!response.ok) throw new Error("Failed to fetch trip participants");

  // Raw participant payload from backend
  const rawParticipants = await response.json();

  // Try to fetch all users once so we can enrich participant entries with userName/userEmail
  let usersMap: Record<number, { email?: string; username?: string; name?: string }> = {};
  try {
    const users = await getAllUsers();
    usersMap = users.reduce((acc: any, u: any) => {
      acc[u.id || u.userId] = { email: u.email, username: u.username || u.name };
      return acc;
    }, {});
  } catch (err) {
    // If fetching users fails, continue without enrichment
    console.warn('Failed to fetch users for participant enrichment:', err);
  }

 // Map raw participants to frontend TripParticipant type
  const mapped: TripParticipant[] = rawParticipants.map((p: any) => {
    const userId = p.userId;
    const userInfo = usersMap[userId];
    
    return {
      participantId: p.participantId || p.id,
      id: p.id,
      tripId: p.tripId,
      userId: userId,
      userName: userInfo?.username || userInfo?.name || p.userName || `User ${userId}`,
      userEmail: userInfo?.email || p.userEmail || '',
      role: p.role || 'member',
      joinedDate: p.joinedDate,
      isOwner: p.isOwner || false
    };
  });

  return mapped;
}

// Add participant to a trip
export async function addTripParticipant(tripId: number, participant: Omit<TripParticipant, 'participantId' | 'tripId'>): Promise<TripParticipant> {
  const response = await apiFetch(`${API_BASE_URL}/${tripId}/participants`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(participant),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to add participant");
  }
  return response.json();
}

// Remove participant from a trip
export async function removeTripParticipant(participantId: number): Promise<void> {
  const response = await apiFetch(`${API_BASE_URL}/participants/${participantId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to remove participant");
}

// Update participant in a trip
export async function updateTripParticipant(participantId: number, participantData: { role?: string; isOwner?: boolean }): Promise<TripParticipant> {
  console.log('API: Updating participant', participantId, 'with data:', participantData);
  
  const response = await apiFetch(`${API_BASE_URL}/participants/${participantId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(participantData),
  });
  
  console.log('API: Update response status:', response.status);
  
  if (!response.ok) {
    let errorMessage = "Failed to update participant";
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch (e) {
      console.error('Could not parse error response:', e);
    }
    throw new Error(errorMessage);
  }
  
  const result = await response.json();
  console.log('API: Update successful, result:', result);
  return result;
}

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



