import { useState, useEffect, useCallback } from "react";
import { Activity, CreateActivityDto, UpdateActivityDto } from "../types/itinerary";
import { getActivities, createActivity, updateActivity, deleteActivity } from "../services/apiItinerary";

export function useItinerary(tripId: number) {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch all activities for a trip
    const fetchActivities = useCallback(async () => {
        if (!tripId) {
            setActivities([]);
            setLoading(false);
            return;
        }
        
        setLoading(true);
        try {
            const data = await getActivities(tripId);
            console.log('Fetched activities for tripId', tripId, ':', data);
            setActivities(data);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching activities:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [tripId]);

    // Add a new activity
    const addActivity = async (activityData: CreateActivityDto) => {
        if (!tripId) {
            throw new Error('Trip ID is required to add an activity');
        }
        
        try {
            const newActivity = await createActivity(tripId, activityData);
            console.log('Activity created, refetching activities...');
            // Instead of manually updating state, refetch to ensure data consistency
            await fetchActivities();
            setError(null);
            return newActivity;
        } catch (err: any) {
            console.error('Error creating activity:', err);
            setError(err.message);
            throw err;
        }
    };

    // Update an existing activity
    const editActivity = async (activityId: number, activityData: UpdateActivityDto) => {
        try {
            const updated = await updateActivity(activityId, activityData);
            setActivities(prev => 
                prev.map(activity => 
                    activity.activityId === activityId ? updated : activity
                )
            );
            setError(null);
            return updated;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    // Delete an activity
    const removeActivity = async (activityId: number) => {
        try {
            await deleteActivity(activityId);
            setActivities(prev => 
                prev.filter(activity => activity.activityId !== activityId)
            );
            setError(null);
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    // Fetch activities on component mount and when tripId changes
    useEffect(() => {
        fetchActivities();
    }, [tripId, fetchActivities]);

    return {
        activities,
        loading,
        error,
        fetchActivities,
        addActivity,
        editActivity,
        removeActivity
    };
}