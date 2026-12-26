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
  const { user, isAuthenticated, isFirebaseReady } = useAuth();

  // In Part 1 UI foundation, allow inspecting prepared portal layouts clearly labelled as DEMO DATA.
  if (!isFirebaseReady && allowPreviewAccess) {
    return <Outlet />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  return <Outlet />;
};
