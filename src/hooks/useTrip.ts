
import { useState, useEffect, useCallback } from "react";
import { getTrips, createTrip, updateTrip, deleteTrip, getTripById, getTripParticipants, addTripParticipant, removeTripParticipant, updateTripParticipant } from "../services/apiTrips";

// Gebruik de Trip interface uit het gedeelde types bestand
import type { Trip, UpdateTripDto, CreateTripDto, TripParticipant } from "../types/index";

export function useTrips(userId?: number) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Haal alle trips op
  const fetchTrips = async () => {
    // Do not attempt to fetch if we don't have a valid userId
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getTrips(userId);
      setTrips(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Voeg een nieuwe trip toe
  const addTrip = async (tripData: Omit<CreateTripDto, "userId">) => {
    if (!userId) {
      const errMsg = 'Cannot create trip: missing userId';
      setError(errMsg);
      throw new Error(errMsg);
    }

    try {
      const createData: CreateTripDto = {
        userId: userId,
        tripName: tripData.tripName,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        destination: tripData.destination,
        description: tripData.description,
        transportation: tripData.transportation
      };
      const newTrip = await createTrip(createData);
      setTrips((prev: Trip[]) => [...prev, newTrip]);
      return newTrip;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Update een bestaande trip
  const editTrip = async (tripId: number, tripData: UpdateTripDto) => {
    try {
      const updated: Trip = await updateTrip(tripId, tripData);
      setTrips((prev: Trip[]) =>
        prev.map((t: Trip) => (t.tripId === tripId ? updated : t))
      );
      return updated;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Verwijder een trip
  const removeTrip = async (tripId: number) => {
    try {
      await deleteTrip(tripId);
      setTrips((prev: Trip[]) => prev.filter((t: Trip) => t.tripId !== tripId));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Initial fetch
  useEffect(() => {
  const fetchData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getTrips(userId);
      setTrips(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, [userId]); 


  return { trips, loading, error, fetchTrips, addTrip, editTrip, removeTrip };
}

// Hook for managing trip participants
export function useTripParticipants(tripId: number) {
  const [participants, setParticipants] = useState<TripParticipant[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch participants for a specific trip
  const fetchTripParticipants = useCallback(async (id: number = tripId) => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await getTripParticipants(id);
      setParticipants(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching trip participants:', err);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  // Add participant to trip
  const addParticipant = async (participantData: Omit<TripParticipant, 'participantId' | 'tripId'>) => {
    try {
      setLoading(true);
      const newParticipant = await addTripParticipant(tripId, participantData);
      setParticipants(prev => [...prev, newParticipant]);
      return newParticipant;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Remove participant from trip
  const removeParticipant = async (participantId: number) => {
    try {
      setLoading(true);
      await removeTripParticipant(participantId);
      setParticipants(prev => prev.filter(p => p.participantId !== participantId));
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Edit participant in trip
  const editParticipant = async (participantId: number, participantData: { role?: string; isOwner?: boolean }) => {
    try {
      setLoading(true);
      setError(null);
      console.log('Hook: Editing participant', participantId, 'with data:', participantData);
      
      const updatedParticipant = await updateTripParticipant(participantId, participantData);
      console.log('Hook: Participant updated successfully:', updatedParticipant);
      
      // Update the participants list with the response from backend
      setParticipants(prev => prev.map(p => 
        p.participantId === participantId ? { ...p, ...updatedParticipant } : p
      ));
      
      return updatedParticipant;
    } catch (err: any) {
      console.error('Hook: Error editing participant:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Fetch participants on mount
  useEffect(() => {
    if (tripId) {
      fetchTripParticipants(tripId);
    }
  }, [tripId, fetchTripParticipants]);

  return { 
    participants, 
    loading, 
    error, 
    fetchTripParticipants, 
    addParticipant, 
    removeParticipant,
    editParticipant
  };
}

// Hook for getting a single trip by ID
export function useSingleTrip(tripId: number) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrip = useCallback(async () => {
    if (!tripId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await getTripById(tripId);
      setTrip(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  return { trip, loading, error, refetch: fetchTrip };
}
