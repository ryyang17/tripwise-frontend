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
    setLoading(true);
    setError(null);
    try {
      const data = await userService.getUserById(id);
      setUser(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user';
      setError(errorMessage);
      console.error('Error in fetchUser:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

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
      // Ensure all fields are included
      const completeUserData: UpdateUserRequest = {
        username: userData.username || userData.email.split('@')[0], // Generate username from email if not provided
        name: userData.name,
        email: userData.email,
        bio: userData.bio || '',
        location: userData.location || '',
        joinDate: userData.joinDate,
        favoriteDestination: userData.favoriteDestination || '',
        travelStyle: userData.travelStyle || 'Adventure',
        notifications: userData.notifications ?? true,
        currency: userData.currency || 'USD'
      };

      const updatedUser = await userService.updateUser(id, completeUserData);
      setUser(updatedUser);
      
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
