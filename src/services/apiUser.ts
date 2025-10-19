import { User, CreateUserRequest, UpdateUserRequest } from '../types/User';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const BASE_URL = `${API_URL}/api/users`;

/**
 * Get all users
 */
export const getAllUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch(BASE_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (userId: number): Promise<User> => {
  try {
    const response = await fetch(`${BASE_URL}/${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw error;
  }
};

/**
 * Create a new user
 */
export const createUser = async (userData: CreateUserRequest): Promise<User> => {
  try {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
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

/**
 * Update an existing user
 * Sends ALL profile fields in the request body
 */
export const updateUser = async (userId: number, userData: UpdateUserRequest): Promise<User> => {
  try {
    // Ensure all required fields are included in the request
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

    const response = await fetch(`${BASE_URL}/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(completeUserData),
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
 * Delete a user (if needed in the future)
 */
export const deleteUser = async (userId: number): Promise<void> => {
  try {
    const response = await fetch(`${BASE_URL}/${userId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`Failed to delete user: ${response.statusText}`);
    }
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw error;
  }
};
