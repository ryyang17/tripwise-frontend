export interface User {
  id?: number; 
  userId?: number; 
  username: string; 
  name: string;
  email: string;
  bio: string;
  location: string;
  joinDate?: string;
  favoriteDestination: string;
  travelStyle: string;
  notifications: boolean;
  currency: string;
  createdDate?: string;
}

export interface UserProfile extends User {
  // Additional frontend-specific fields can be added here if needed
}

export type CreateUserRequest = Omit<User, 'userId' | 'createdDate'>;
export type UpdateUserRequest = Omit<User, 'userId' | 'createdDate'>;
