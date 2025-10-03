
import { useState, useEffect } from "react";
import { getTrips, createTrip, updateTrip, deleteTrip } from "../services/apiTrips";

// Defineer een interface voor je Trip object
export interface Trip {
  id: number;
  tripName: string;
  startDate: string;
  endDate: string;
  transportation: "plane" | "car" | "bus" | "train";
  destination: string;
  description?: string;
  createdDate: string;
  active: boolean;
}

export function useTrips(userId: number) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Haal alle trips op
  const fetchTrips = async () => {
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
  const addTrip = async (tripData: Omit<Trip, "id">) => {
    try {
      const newTrip = await createTrip(tripData);
      setTrips((prev: Trip[]) => [...prev, newTrip]);
      return newTrip;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Update een bestaande trip
  const editTrip = async (tripId: number, tripData: Omit<Trip, "id">) => {
    try {
      const updated = await updateTrip(tripId, tripData);
      setTrips((prev: Trip[]) =>
        prev.map((t: Trip) => (t.id === tripId ? updated : t))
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
      setTrips((prev: Trip[]) => prev.filter((t: Trip) => t.id !== tripId));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  // Initial fetch
  useEffect(() => {
  const fetchData = async () => {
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
