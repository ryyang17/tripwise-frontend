import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated, validateTokenWithBackend, removeToken } from '../services/authService';

const ProtectedRoute: React.FC = () => {
  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const validateAuth = async () => {
      // First check if token exists and is not expired locally
      if (!isAuthenticated()) {
        setIsValid(false);
        setIsValidating(false);
        return;
      }

      // Then validate with backend
      try {
        const isValidToken = await validateTokenWithBackend();
        if (!isValidToken) {
          removeToken();
          setIsValid(false);
        } else {
          setIsValid(true);
        }
      } catch {
        removeToken();
        setIsValid(false);
      } finally {
        setIsValidating(false);
      }
    };

    validateAuth();
  }, []);

  if (isValidating) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        fontSize: '18px'
      }}>
        Validating authentication...
      </div>
    );
  }

  return isValid ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;

