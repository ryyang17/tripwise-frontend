import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  login as svcLogin,
  logout as svcLogout,
  getCurrentUser,
  isAuthenticated as svcIsAuthenticated,
  validateTokenWithBackend,
} from '../services/authService';
import { getCurrentUser as apiGetCurrentUser } from '../services/apiUser';
import api from '../services/axiosConfig';

type User = { username?: string; userId?: number } | null;

type AuthContextType = {
  authenticated: boolean;
  user: User;
  isValidating: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  validate: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User>(null);
  const [isValidating, setIsValidating] = useState<boolean>(true);

  useEffect(() => {
    const init = async () => {
      const local = svcIsAuthenticated();
      if (!local) {
        setAuthenticated(false);
        setUser(null);
        setIsValidating(false);
        return;
      }
      
      const tokenUser = getCurrentUser();
      console.log('Token user on init:', tokenUser);
      setAuthenticated(true);
      setUser(tokenUser);

      try {
        const ok = await validateTokenWithBackend();
        if (!ok) {
          // Don't auto-logout on validation failure
          // Keep user authenticated but show warning
          console.warn('Token validation failed - user may need to re-login');
          setAuthenticated(true);
          const currentUser = getCurrentUser();
          console.log('Current user after validation fail:', currentUser);
          setUser(currentUser);
        } else {
          // Fetch fresh user data from API
          try {
            const freshUser = await apiGetCurrentUser();
            console.log('Fresh user data from API:', freshUser);
            setUser({
              username: freshUser.username || freshUser.name,
              userId: freshUser.userId || freshUser.id
            });
          } catch (err) {
            console.warn('Could not fetch fresh user from API:', err);
            setAuthenticated(true);
            const currentUser = getCurrentUser();
            console.log('Fallback to token user after validation:', currentUser);
            setUser(currentUser);
          }
        }
      } catch (err) {
        // Keep optimistic authenticated state on network errors
        console.warn('Token validation error (network issue):', err);
        setAuthenticated(true);
        const currentUser = getCurrentUser();
        console.log('Current user after network error:', currentUser);
        setUser(currentUser);
      } finally {
        setIsValidating(false);
      }
    };

    init();

    // Remove the auto-logout listener since we don't want automatic logouts
    // Users should only be logged out when they explicitly click logout
  }, []);

  const login = async (username: string, password: string) => {
    await svcLogin(username, password);
    setAuthenticated(true);
    
    try {
      // Try to get user from API first
      const currentFromApi = await apiGetCurrentUser();
      console.log('Got user from API:', currentFromApi);
      const userToSet = { 
        username: currentFromApi.username || currentFromApi.name, 
        userId: currentFromApi.userId || currentFromApi.id
      };
      console.log('Setting user to:', userToSet);
      setUser(userToSet);
    } catch (err) {
      // Fallback to token data if API call fails
      console.warn('Failed to fetch user from API, using token data:', err);
      const current = getCurrentUser();
      console.log('Fallback user from token:', current);
      setUser(current);
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to clear HttpOnly cookie
      await api.post('/api/auth/logout');
    } catch (err) {
      // Ignore errors, still clear local token
      console.warn('Logout API call failed, clearing local session anyway');
    }
    
    svcLogout();
    setAuthenticated(false);
    setUser(null);
  };

  const validate = async () => {
    setIsValidating(true);
    try {
      const ok = await validateTokenWithBackend();
      if (!ok) {
        // Don't auto-logout on validation failure
        // Let user decide when to logout
        console.warn('Token validation failed - user may need to re-login');
        setAuthenticated(true);
        setUser(getCurrentUser());
        return false;
      }
      setAuthenticated(true);
      setUser(getCurrentUser());
      return true;
    } catch (err) {
      // Keep user authenticated on network errors
      console.warn('Token validation error (network issue):', err);
      setAuthenticated(true);
      setUser(getCurrentUser());
      return true;
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <AuthContext.Provider value={{ authenticated, user, isValidating, login, logout, validate }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
