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
      console.log('🔄 AuthContext init started');
      const local = svcIsAuthenticated();
      console.log('🔑 Local token check:', local);
      if (!local) {
        console.log('❌ No valid token found');
        setAuthenticated(false);
        setUser(null);
        setIsValidating(false);
        return;
      }

      // Optimistically use local token so UI doesn't flash
      const tokenUser = getCurrentUser();
      console.log('👤 Token user:', tokenUser);
      setAuthenticated(true);
      setUser(tokenUser);

      try {
        console.log('🔍 Validating token with backend...');
        const ok = await validateTokenWithBackend();
        console.log('✓ Backend validation result:', ok);
        if (!ok) {
          console.warn('⚠️ Backend validation failed - logging out');
          svcLogout();
          setAuthenticated(false);
          setUser(null);
        } else {
          console.log('✅ Backend validation successful');
          setAuthenticated(true);
          setUser(getCurrentUser());
        }
      } catch (err) {
        console.error('❌ Auth validation error:', err);
        // Keep optimistic authenticated state on network errors
        // validateTokenWithBackend already returns true on network errors
        setAuthenticated(true);
        setUser(getCurrentUser());
      } finally {
        setIsValidating(false);
        console.log('✓ AuthContext init complete');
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
    // Prefer authoritative user data from backend
    try {
      const currentFromApi = await apiGetCurrentUser();
      console.log('✅ User from API /me endpoint:', currentFromApi);
      setUser({ 
        username: currentFromApi.username, 
        userId: currentFromApi.userId // Now properly mapped in apiUser.ts
      });
    } catch (err) {
      const current = getCurrentUser();
      console.log('⚠️ Fallback to token user (API failed):', current, 'error:', err);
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
      console.error('Validate error:', err);
      // Keep user authenticated on network errors
      // validateTokenWithBackend returns true on network errors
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

export default AuthContext;
