import { TripParticipant } from '../types';
import { getAllUsers } from './apiUser';
import { apiFetch } from './apiService';

const API_BASE_URL = '/api/trips';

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
  const mapped: TripParticipant[] = rawParticipants.map((p: any) => ({
    participantId: p.participantId || p.id,
    id: p.id,
    tripId: p.tripId,
    userId: p.userId,
    userName: (usersMap[p.userId] && (usersMap[p.userId].username || usersMap[p.userId].name)) || p.userName,
    userEmail: (usersMap[p.userId] && usersMap[p.userId].email) || p.userEmail,
    role: p.role,
    joinedDate: p.joinedDate,
    isOwner: p.isOwner || false
  }));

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

// Remove participant from a trip
export async function removeTripParticipant(participantId: number): Promise<void> {
  const response = await apiFetch(`${API_BASE_URL}/participants/${participantId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to remove participant");
}
