import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; requireAdmin?: boolean }> = ({
  children,
  requireAdmin = false,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-state container">
        <div className="spinner" />
        <p>Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="container section" style={{ textAlign: 'center', maxWidth: 560 }}>
        <div className="surface-card">
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Restricted Area</span>
          <h1 className="display-title" style={{ fontSize: '2rem' }}>Admin Access Required</h1>
          <p className="section-desc">
            Your current account (<strong>{user.email}</strong>) is signed in with customer permissions. Sign in with an administrator account to access the management dashboard.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
