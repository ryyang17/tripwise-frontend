import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  login as svcLogin,
  logout as svcLogout,
  getCurrentUser,
  isAuthenticated as svcIsAuthenticated,
  validateTokenWithBackend,
} from '../services/authService';
import { getCurrentUser as apiGetCurrentUser } from '../services/apiUser';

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
      setAuthenticated(true);
      setUser(tokenUser);

      try {
        const ok = await validateTokenWithBackend();
        if (!ok) {
          svcLogout();
          setAuthenticated(false);
          setUser(null);
        } else {
          setAuthenticated(true);
          setUser(getCurrentUser());
        }
      } catch (err) {
        // Keep optimistic authenticated state on network errors
        setAuthenticated(true);
        setUser(getCurrentUser());
      } finally {
        setIsValidating(false);
      }
    };

    init();

    // Listen for application-level logout events (dispatched by apiService on 401)
    const onAppLogout = () => {
      svcLogout();
      setAuthenticated(false);
      setUser(null);
    };

    window.addEventListener('app:logout', onAppLogout as EventListener);
    return () => {
      window.removeEventListener('app:logout', onAppLogout as EventListener);
    };
  }, []);

  const login = async (username: string, password: string) => {
    await svcLogin(username, password);
    setAuthenticated(true);
    
    try {
      const currentFromApi = await apiGetCurrentUser();
      setUser({ 
        username: currentFromApi.username, 
        userId: currentFromApi.userId
      });
    } catch (err) {
      const current = getCurrentUser();
      setUser(current);
    }
  };

  const logout = () => {
    svcLogout();
    setAuthenticated(false);
    setUser(null);
  };

  const validate = async () => {
    setIsValidating(true);
    try {
      const ok = await validateTokenWithBackend();
      if (!ok) {
        svcLogout();
        setAuthenticated(false);
        setUser(null);
        return false;
      }
      setAuthenticated(true);
      setUser(getCurrentUser());
      return true;
    } catch (err) {
      // Keep user authenticated on network errors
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
