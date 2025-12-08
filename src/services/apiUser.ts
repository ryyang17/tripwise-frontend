import { User, CreateUserRequest, UpdateUserRequest } from '../types/User';
import api from './axiosConfig';

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const response = await api.get('/api/users');
    return response.data as User[];
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User> => {
  try {
    const response = await api.get('/api/users/me');
    const data = response.data as any;
    console.log('Raw API response from /api/users/me:', data);
    
    const userId = data.id || data.userId || data.user_id;
    console.log('Extracted userId from API response:', userId);
    
    return {
      ...data,
      userId: userId,
      name: data.username || data.name
    };
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

export const getUserById = async (userId: number): Promise<User> => {
  try {
    const response = await api.get(`/api/users/${userId}`);
    return response.data as User;
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw error;
  }
};

export const createUser = async (userData: CreateUserRequest): Promise<User> => {
  try {
    const response = await api.post('/api/users', userData);
    return response.data as User;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const updateUser = async (userId: number, userData: UpdateUserRequest): Promise<User> => {
  try {
    const response = await api.put(`/api/users/${userId}`, userData);
    return response.data as User;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

/**
 * Update user's preferred currency (PATCH /api/users/{id}/currency)
 */
export const updateUserCurrency = async (userId: number, currency: string): Promise<{ success: boolean; message: string; currency: string }> => {
  try {
    const response = await api.patch(`/api/users/${userId}/currency`, { currency });
    return response.data as { success: boolean; message: string; currency: string };
  } catch (error) {
    console.error('Error updating user currency:', error);
    throw error;
  }
};

/**
 * Update user profile fields (PATCH /api/users/{id}/profile)
 */
export const updateUserProfile = async (
  userId: number,
  updates: Partial<Pick<User, 'bio' | 'location' | 'favoriteDestination' | 'travelStyle' | 'notifications' | 'currency'>>
): Promise<{ success: boolean; message: string; user: User }> => {
  try {
    const response = await api.patch(`/api/users/${userId}/profile`, updates);
    return response.data as { success: boolean; message: string; user: User };
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

/**
 * Delete a user (if needed in the future)
 */
export const deleteUser = async (userId: number): Promise<void> => {
  try {
    await api.delete(`/api/users/${userId}`);
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw error;
  }
};