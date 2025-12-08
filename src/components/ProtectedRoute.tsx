import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute: React.FC = () => {
  const { authenticated, isValidating, user } = useAuth();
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
            backgroundColor: '#f5f5f5',
            borderBottom: '1px solid #e0e0e0',
            fontSize: '14px',
            color: '#666',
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

