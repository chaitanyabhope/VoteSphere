import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types';

/**
 * ProtectedRoute — Architectural Preparation Only (Part 1).
 *
 * SECURITY NOTICE:
 * Client-side route guards improve UX only. They NEVER provide real security.
 * When Firebase Authentication and Cloud Firestore are integrated in later phases,
 * all authorization checks MUST be enforced server-side via Firestore Security Rules
 * and Firebase Cloud Functions using verified custom claims.
 */

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  allowPreviewAccess?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  allowPreviewAccess = true,
}) => {
  const { roles, isAuthenticated, isFirebaseReady, isSuperAdmin } = useAuth();

  if (!isFirebaseReady && allowPreviewAccess) {
    return <Outlet />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace />;
  }

  if (allowedRoles) {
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
