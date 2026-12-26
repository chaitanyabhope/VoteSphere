import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { PageSkeletonLoader } from '../components/feedback/SkeletonLoader';
import type { UserRole } from '../types';

/**
 * ProtectedRoute — Client-side authentication and role guard.
 *
 * SECURITY NOTICE:
 * Client-side route guards improve UX only. Server-side authorization is
 * enforced by Firestore Security Rules and Firebase Cloud Functions.
 */

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const location = useLocation();
  const { authReady, roles, isAuthenticated, isSuperAdmin } = useAuth();

  if (!authReady) {
    return <PageSkeletonLoader />;
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={ROUTES.login} state={{ from: returnTo }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.some((role) =>
      role === 'super_admin' || role === 'admin'
        ? isSuperAdmin || roles.includes('superAdmin')
        : roles.includes(role as 'voter' | 'creator' | 'superAdmin')
    );
    if (!hasRole) {
      return <Navigate to={ROUTES.dashboard} replace />;
    }
  }

  return <Outlet />;
};
