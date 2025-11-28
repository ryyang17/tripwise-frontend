import { User, CreateUserRequest, UpdateUserRequest } from '../types/User';
import { getToken } from './authService';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const BASE_URL = `${API_URL}/api/users`;

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const token = getToken();
    const response = await fetch(BASE_URL, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User> => {
  try {
    const token = getToken();
    const response = await fetch(`${BASE_URL}/me`, {
      credentials: 'include',
      headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch current user: ${response.statusText}`);
    }
    const data = await response.json();
    
    return {
      ...data,
      userId: data.id,
      name: data.username 
    };
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

export const getUserById = async (userId: number): Promise<User> => {
  try {
    const token = getToken();
    const response = await fetch(`${BASE_URL}/${userId}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw error;
  }
};

export const createUser = async (userData: CreateUserRequest): Promise<User> => {
  try {
    const token = getToken();
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(errorData || 'Failed to create user');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const updateUser = async (userId: number, userData: UpdateUserRequest): Promise<User> => {
  try {
    const token = getToken();
    const response = await fetch(`${BASE_URL}/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(errorData || 'Failed to update user');
    }
    return await response.json();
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
    const token = getToken();
    const response = await fetch(`${BASE_URL}/${userId}/currency`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ currency }),
    });
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(errorData || 'Failed to update currency');
    }
    return await response.json();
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
    const token = getToken();
    const response = await fetch(`${BASE_URL}/${userId}/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(errorData || 'Failed to update profile');
    }
    return await response.json();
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
    const token = getToken();
    const response = await fetch(`${BASE_URL}/${userId}`, {
      method: 'DELETE',
      headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
    });
    
    if (!response.ok) {
      throw new Error(`Failed to delete user: ${response.statusText}`);
    }
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw error;
  }
};
