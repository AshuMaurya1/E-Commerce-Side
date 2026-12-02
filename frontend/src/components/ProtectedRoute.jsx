import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageSpinner } from './Skeletons';

export function ProtectedRoute({ children, requireAdmin = false, requireSuperAdmin = false }) {
  const { authReady, isAuthenticated, isAdmin, isSuperAdmin } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return <PageSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
