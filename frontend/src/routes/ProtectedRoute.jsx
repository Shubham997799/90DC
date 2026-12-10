import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, isAdminRole } from '../context/AuthContext';

export function CustomerRouteGuard({ children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${next}`} replace />;
  }
  if (isAdminRole(user?.role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

export function AdminRouteGuard({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdminRole(user?.role)) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children;
}

export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={isAdminRole(user?.role) ? '/admin/dashboard' : '/app/dashboard'} replace />;
  }
  return children;
}

export const AdminRoute = AdminRouteGuard;
export default CustomerRouteGuard;
