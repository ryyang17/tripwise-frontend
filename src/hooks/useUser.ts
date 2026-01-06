/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useCallback } from 'react';
import { User, CreateUserRequest, UpdateUserRequest } from '../types/User';
import * as userService from '../services/apiUser';

/**
 * Custom hook for managing user profile data
 */
export const useUser = (userId?: number) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Simple client-side cache TTL (in ms)
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  const getCacheKey = useCallback((id: number) => `user-cache:${id}`, []);
  const readCachedUser = useCallback((id: number): User | null => {
    try {
      const raw = localStorage.getItem(getCacheKey(id));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { data: User; timestamp: number };
      if (Date.now() - parsed.timestamp < CACHE_TTL) return parsed.data;
      return null;
    } catch {
      return null;
    }
  }, [getCacheKey, CACHE_TTL]);
  const writeCachedUser = useCallback((id: number, data: User) => {
    try {
      localStorage.setItem(
        getCacheKey(id),
        JSON.stringify({ data, timestamp: Date.now() })
      );
    } catch {
      // Ignore cache write errors
    }
  }, [getCacheKey]);

  /**
   * Fetch all users
   */
  const fetchAllUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      console.error('Error in fetchAllUsers:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch a specific user by ID
   */
  const fetchUser = useCallback(async (id: number) => {
    setError(null);
    // Try cache first to avoid layout shifts on first render
    const cached = readCachedUser(id);
    if (cached) {
      const formattedCached = {
        ...cached,
        joinDate: cached.createdDate
          ? new Date(cached.createdDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : undefined,
      } as User;
      setUser(formattedCached);
    }

    setLoading(true);
    try {
      const data = await userService.getUserById(id);
      const formattedData = {
        ...data,
        joinDate: data.createdDate
          ? new Date(data.createdDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : undefined,
      };
      setUser(formattedData);
      writeCachedUser(id, formattedData as User);
      return formattedData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user';
      setError(errorMessage);
      console.error('Error in fetchUser:', err);
      return cached || null;
    } finally {
      setLoading(false);
    }
  }, [readCachedUser, writeCachedUser]);

  /**
   * Create a new user
   */
  const createUser = useCallback(async (userData: CreateUserRequest) => {
    setLoading(true);
    setError(null);
    try {
      const newUser = await userService.createUser(userData);
      setUser(newUser);
      // Optionally refresh the users list
      setUsers(prevUsers => [...prevUsers, newUser]);
      return newUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create user';
      setError(errorMessage);
      console.error('Error in createUser:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update an existing user
   * Ensures all profile fields are sent in the request body
   */
  const updateUserProfile = useCallback(async (id: number, userData: UpdateUserRequest) => {
    setLoading(true);
    setError(null);
    try {
      // Get the current user to preserve the created date
      const currentUser = await userService.getUserById(id);
      
      // Ensure all fields are included
      const completeUserData: UpdateUserRequest = {
        username: userData.username || userData.email.split('@')[0], // Generate username from email if not provided
        name: userData.name,
        email: userData.email,
        bio: userData.bio || '',
        location: userData.location || '',
        joinDate: userData.joinDate,
        favoriteDestination: userData.favoriteDestination || '',
        travelStyle: userData.travelStyle || '',
        notifications: userData.notifications ?? true,
        currency: userData.currency || ''
      };

      const updatedUser = await userService.updateUser(id, completeUserData);
      // Format the date using the existing createdDate
      const formattedUser = {
        ...updatedUser,
        joinDate: currentUser.createdDate 
          ? new Date(currentUser.createdDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })
          : undefined
      };
      setUser(formattedUser);
      // Update cache with latest user
      writeCachedUser(id, formattedUser as User);
      
      // Update in the users list if it exists
      setUsers(prevUsers => 
        prevUsers.map(u => u.userId === id ? updatedUser : u)
      );
      
      return updatedUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update user';
      setError(errorMessage);
      console.error('Error in updateUserProfile:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Delete a user
   */
  const deleteUser = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await userService.deleteUser(id);
      setUser(null);
      setUsers(prevUsers => prevUsers.filter(u => u.userId !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete user';
      setError(errorMessage);
      console.error('Error in deleteUser:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Auto-fetch user on mount if userId is provided
   */
  useEffect(() => {
    if (userId) {
      fetchUser(userId);
    }
  }, [userId, fetchUser]);

  return {
    user,
    users,
    loading,
    error,
    fetchUser,
    fetchAllUsers,
    createUser,
    updateUserProfile,
    deleteUser,
    setUser,
    setError
  };
};

export default useUser;
