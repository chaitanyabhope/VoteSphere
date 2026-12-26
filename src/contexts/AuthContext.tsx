import React, { createContext, useContext, useState } from 'react';
import type { User } from '../types';
import { isFirebaseConfigured } from '../services/firebase/config';

/**
 * AuthContext — Part 1 Structural Preparation ONLY.
 *
 * IMPORTANT:
 * - No fake authentication or localStorage session tokens exist here.
 * - `user` remains null until Firebase Phone Authentication is connected in Part 2.
 * - `pendingPhoneNumber` is kept strictly in memory to hand off between the Login/Register
 *   UI and the OTP Verification UI preview.
 * - Navigation hiding or client-side guards are UX conveniences only — real authorization
 *   must always be enforced server-side via Firebase Security Rules and Cloud Functions.
 */

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isFirebaseReady: boolean;
  pendingPhoneNumber: string;
  pendingDisplayName: string;
  pendingAuthMode: 'login' | 'register';
  setPendingVerification: (payload: {
    phoneNumber: string;
    displayName?: string;
    mode: 'login' | 'register';
  }) => void;
  clearPendingVerification: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user] = useState<User | null>(null);
  const [pendingPhoneNumber, setPendingPhoneNumber] = useState('');
  const [pendingDisplayName, setPendingDisplayName] = useState('');
  const [pendingAuthMode, setPendingAuthMode] = useState<'login' | 'register'>('login');

  const setPendingVerification = ({
    phoneNumber,
    displayName = '',
    mode,
  }: {
    phoneNumber: string;
    displayName?: string;
    mode: 'login' | 'register';
  }) => {
    setPendingPhoneNumber(phoneNumber);
    setPendingDisplayName(displayName);
    setPendingAuthMode(mode);
  };

  const clearPendingVerification = () => {
    setPendingPhoneNumber('');
    setPendingDisplayName('');
    setPendingAuthMode('login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isFirebaseReady: isFirebaseConfigured(),
        pendingPhoneNumber,
        pendingDisplayName,
        pendingAuthMode,
        setPendingVerification,
        clearPendingVerification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
