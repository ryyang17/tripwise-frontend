import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const ProtectedRoute: React.FC = () => {
  const { authenticated, isValidating, user } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();

  if (isValidating) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          fontSize: '18px',
        }}
      >
        Validating authentication...
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // User is authenticated, show user info and allow access
  return (
    <>
      {user && (
        <div
          style={{
            padding: '12px 24px',
            backgroundColor: theme === 'dark' ? '#23272f' : '#f5f5f5',
            borderBottom: theme === 'dark' ? '1px solid #333' : '1px solid #e0e0e0',
            fontSize: '14px',
            color: theme === 'dark' ? '#eee' : '#666',
            textAlign: 'right',
          }}
        >
          Welcome, <strong>{user.username}</strong>
        </div>
      )}
      <Outlet />
    </>
  );
};

export default ProtectedRoute;

