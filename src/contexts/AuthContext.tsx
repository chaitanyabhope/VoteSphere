import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  clearRecaptcha,
  confirmPhoneOtp,
  requestPhoneOtp,
  resetPendingConfirmation,
  signInWithGooglePopup,
  signOutUser,
} from '../services/authService';
import {
  checkIsSuperAdmin,
  ensureUserProfile,
  getUserProfile,
} from '../services/userService';
import type { UserProfileDoc, UserRole } from '../types/firebase';

const DEMO_MODE_STORAGE_KEY = 'votesphere_demo_mode';

export interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfileDoc | null;
  roles: UserRole[];
  isSuperAdmin: boolean;
  isAuthenticated: boolean;
  authReady: boolean;
  isFirebaseReady: boolean;
  isDemoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  authError: string | null;
  clearAuthError: () => void;
  pendingPhoneNumber: string;
  pendingDisplayName: string;
  pendingEmail: string;
  pendingAuthMode: 'login' | 'register';
  setPendingVerification: (payload: {
    phoneNumber: string;
    displayName?: string;
    email?: string;
    mode: 'login' | 'register';
  }) => void;
  clearPendingVerification: () => void;
  sendPhoneOtp: (rawPhone: string, countryCode?: string, containerId?: string) => Promise<string>;
  verifyPhoneOtp: (otpCode: string) => Promise<UserProfileDoc>;
  signInWithGoogle: () => Promise<UserProfileDoc>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<UserProfileDoc | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readInitialDemoPreference(): boolean {
  try {
    const saved = window.localStorage.getItem(DEMO_MODE_STORAGE_KEY);
    if (saved === 'false') return false;
    if (saved === 'true') return true;
  } catch {
    // Ignore storage access errors
  }
  return false;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoModeState] = useState<boolean>(readInitialDemoPreference);
  const [authError, setAuthError] = useState<string | null>(null);

  const [pendingPhoneNumber, setPendingPhoneNumber] = useState('');
  const [pendingDisplayName, setPendingDisplayName] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingAuthMode, setPendingAuthMode] = useState<'login' | 'register'>('login');

  const setDemoMode = useCallback((enabled: boolean) => {
    setIsDemoModeState(enabled);
    try {
      window.localStorage.setItem(DEMO_MODE_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const syncUserProfile = useCallback(
    async (
      user: FirebaseUser,
      overrides?: { fullName?: string; email?: string; phoneNumber?: string }
    ): Promise<UserProfileDoc> => {
      const userProfile = await ensureUserProfile(user, overrides);
      const adminFlag = await checkIsSuperAdmin(user);
      setProfile(userProfile);
      setIsSuperAdmin(adminFlag);
      return userProfile;
    },
    []
  );

  useEffect(() => {
    if (!isFirebaseConfigured() || !auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const loaded = await syncUserProfile(user);
          setProfile(loaded);
          // Once signed in, default to Live Firebase mode so operations hit real backend.
          setDemoMode(false);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load your profile.');
        }
      } else {
        setProfile(null);
        setIsSuperAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      unsubscribe();
      clearRecaptcha();
    };
  }, [setDemoMode, syncUserProfile]);

  const setPendingVerification = useCallback(
    ({
      phoneNumber,
      displayName = '',
      email = '',
      mode,
    }: {
      phoneNumber: string;
      displayName?: string;
      email?: string;
      mode: 'login' | 'register';
    }) => {
      setPendingPhoneNumber(phoneNumber);
      setPendingDisplayName(displayName);
      setPendingEmail(email);
      setPendingAuthMode(mode);
    },
    []
  );

  const clearPendingVerification = useCallback(() => {
    setPendingPhoneNumber('');
    setPendingDisplayName('');
    setPendingEmail('');
    setPendingAuthMode('login');
    resetPendingConfirmation();
    clearRecaptcha();
  }, []);

  const sendPhoneOtp = useCallback(
    async (rawPhone: string, countryCode = '+91', containerId = 'recaptcha-container') => {
      setAuthError(null);
      const { phoneNumber } = await requestPhoneOtp(rawPhone, countryCode, containerId);
      setPendingPhoneNumber(phoneNumber);
      return phoneNumber;
    },
    []
  );

  const verifyPhoneOtp = useCallback(
    async (otpCode: string) => {
      setAuthError(null);
      const signedInUser = await confirmPhoneOtp(otpCode);
      const loadedProfile = await syncUserProfile(signedInUser, {
        fullName: pendingDisplayName || undefined,
        email: pendingEmail || undefined,
        phoneNumber: signedInUser.phoneNumber || pendingPhoneNumber || undefined,
      });
      setFirebaseUser(signedInUser);
      setDemoMode(false);
      setPendingPhoneNumber('');
      setPendingDisplayName('');
      setPendingEmail('');
      return loadedProfile;
    },
    [pendingDisplayName, pendingEmail, pendingPhoneNumber, setDemoMode, syncUserProfile]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const signedInUser = await signInWithGooglePopup();
    const loadedProfile = await syncUserProfile(signedInUser);
    setFirebaseUser(signedInUser);
    setDemoMode(false);
    return loadedProfile;
  }, [setDemoMode, syncUserProfile]);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
    setFirebaseUser(null);
    setProfile(null);
    setIsSuperAdmin(false);
    setPendingPhoneNumber('');
    setPendingDisplayName('');
    setPendingEmail('');
    setDemoMode(false);
  }, [setDemoMode]);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return null;
    const loaded = await getUserProfile(firebaseUser.uid);
    if (loaded) {
      setProfile(loaded);
    }
    const adminFlag = await checkIsSuperAdmin(firebaseUser);
    setIsSuperAdmin(adminFlag);
    return loaded;
  }, [firebaseUser]);

  const roles: UserRole[] = profile?.roles?.length
    ? isSuperAdmin && !profile.roles.includes('superAdmin')
      ? [...profile.roles, 'superAdmin']
      : profile.roles
    : isSuperAdmin
      ? ['voter', 'superAdmin']
      : [];

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        roles,
        isSuperAdmin,
        isAuthenticated: Boolean(firebaseUser),
        authReady,
        isFirebaseReady: isFirebaseConfigured(),
        isDemoMode: Boolean(firebaseUser) && isDemoMode,
        setDemoMode,
        authError,
        clearAuthError: () => setAuthError(null),
        pendingPhoneNumber,
        pendingDisplayName,
        pendingEmail,
        pendingAuthMode,
        setPendingVerification,
        clearPendingVerification,
        sendPhoneOtp,
        verifyPhoneOtp,
        signInWithGoogle,
        signOut,
        refreshProfile,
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
