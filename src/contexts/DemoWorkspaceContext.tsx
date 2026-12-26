import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_DEMO_NOTIFICATIONS } from '../data/notifications';
import { DEMO_USER, INITIAL_DEMO_SETTINGS } from '../data/users';
import type {
  DemoSettings,
  PlatformNotification,
  PlatformUser,
} from '../types/platform';

interface DemoWorkspaceContextValue {
  user: PlatformUser;
  updateUserProfile: (updates: Partial<Pick<PlatformUser, 'fullName' | 'email' | 'mobileNumber' | 'organization' | 'bio'>>) => void;
  notifications: PlatformNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  settings: DemoSettings;
  updateSettings: <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => void;
  unlockedElectionIds: string[];
  unlockElection: (electionId: string) => void;
}

const DemoWorkspaceContext = createContext<DemoWorkspaceContextValue | undefined>(undefined);

/**
 * Frontend-only React state for Prompt 2 interactive previews.
 * Nothing is persisted to a backend database or fake authentication session.
 */
export const DemoWorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<PlatformUser>(DEMO_USER);
  const [notifications, setNotifications] = useState<PlatformNotification[]>(
    INITIAL_DEMO_NOTIFICATIONS
  );
  const [settings, setSettings] = useState<DemoSettings>(INITIAL_DEMO_SETTINGS);
  const [unlockedElectionIds, setUnlockedElectionIds] = useState<string[]>([]);

  const updateUserProfile = useCallback(
    (
      updates: Partial<
        Pick<PlatformUser, 'fullName' | 'email' | 'mobileNumber' | 'organization' | 'bio'>
      >
    ) => {
      setUser((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateSettings = useCallback(
    <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const unlockElection = useCallback((electionId: string) => {
    setUnlockedElectionIds((prev) => (prev.includes(electionId) ? prev : [...prev, electionId]));
  }, []);

  const unreadCount = useMemo(
    () => notifications.reduce((acc, item) => acc + (item.read ? 0 : 1), 0),
    [notifications]
  );

  const value = useMemo<DemoWorkspaceContextValue>(
    () => ({
      user,
      updateUserProfile,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      settings,
      updateSettings,
      unlockedElectionIds,
      unlockElection,
    }),
    [
      user,
      updateUserProfile,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      settings,
      updateSettings,
      unlockedElectionIds,
      unlockElection,
    ]
  );

  return (
    <DemoWorkspaceContext.Provider value={value}>{children}</DemoWorkspaceContext.Provider>
  );
};

export function useDemoWorkspace(): DemoWorkspaceContextValue {
  const ctx = useContext(DemoWorkspaceContext);
  if (!ctx) {
    throw new Error('useDemoWorkspace must be used within a DemoWorkspaceProvider');
  }
  return ctx;
}
