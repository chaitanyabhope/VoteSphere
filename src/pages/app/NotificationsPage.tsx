import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Check,
  CheckCheck,
  KeyRound,
  Settings,
  Trash2,
  Vote,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { useToast } from '../../contexts/ToastContext';
import {
  deleteNotification as deleteRemoteNotification,
  listMyNotifications,
  markNotificationRead as markRemoteNotificationRead,
} from '../../services/notificationService';
import type { NotificationDoc } from '../../types/firebase';
import type { NotificationCategory } from '../../types/platform';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Tabs } from '../../components/common/Tabs';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { DemoBanner } from '../../components/common/DemoBanner';
import { EmptyState } from '../../components/feedback/EmptyState';
import { cn } from '../../utils/cn';

type FilterTab = 'All' | NotificationCategory;

const categoryIcons: Record<NotificationCategory, React.FC<{ className?: string }>> = {
  Elections: Vote,
  Invitations: KeyRound,
  Results: BarChart3,
  System: Settings,
};

function mapRemoteCategory(cat: NotificationDoc['category']): NotificationCategory {
  switch (cat) {
    case 'election':
      return 'Elections';
    case 'invitation':
      return 'Invitations';
    case 'result':
      return 'Results';
    default:
      return 'System';
  }
}

export const NotificationsPage: React.FC = () => {
  useDocumentTitle('Notifications');
  const { firebaseUser, isAuthenticated, isDemoMode, authReady } = useAuth();
  const useLive = isAuthenticated && !isDemoMode && Boolean(firebaseUser);
  const {
    notifications: demoNotifications,
    unreadCount: demoUnreadCount,
    markNotificationRead: markDemoRead,
    markAllNotificationsRead: markAllDemoRead,
    deleteNotification: deleteDemoNotif,
  } = useDemoWorkspace();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [liveItems, setLiveItems] = useState<NotificationDoc[]>([]);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !useLive || !firebaseUser) return;
    let active = true;
    setLiveError(null);
    listMyNotifications(firebaseUser.uid)
      .then((rows) => {
        if (active) setLiveItems(rows);
      })
      .catch((err) => {
        if (active) {
          setLiveError(err instanceof Error ? err.message : 'Unable to load notifications.');
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, useLive, firebaseUser]);

  const notifications = useMemo(() => {
    if (!useLive) return demoNotifications;
    return liveItems.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      category: mapRemoteCategory(n.category),
      read: n.read,
      timestamp: typeof n.createdAt === 'string' ? n.createdAt : 'Recent',
      relatedElectionId: undefined as string | undefined,
    }));
  }, [useLive, demoNotifications, liveItems]);

  const unreadCount = useLive ? notifications.filter((n) => !n.read).length : demoUnreadCount;

  const markNotificationRead = async (id: string) => {
    if (!useLive) {
      markDemoRead(id);
      return;
    }
    try {
      await markRemoteNotificationRead(id, true);
      setLiveItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      showToast({
        title: 'Could not update notification',
        description: err instanceof Error ? err.message : 'Please try again.',
        type: 'error',
      });
    }
  };

  const deleteNotification = async (id: string) => {
    if (!useLive) {
      deleteDemoNotif(id);
      return;
    }
    try {
      await deleteRemoteNotification(id);
      setLiveItems((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      showToast({
        title: 'Could not delete notification',
        description: err instanceof Error ? err.message : 'Please try again.',
        type: 'error',
      });
    }
  };

  const tabOptions = useMemo(
    () => [
      { id: 'All' as const, label: 'All', count: notifications.length },
      {
        id: 'Elections' as const,
        label: 'Elections',
        count: notifications.filter((n) => n.category === 'Elections').length,
      },
      {
        id: 'Invitations' as const,
        label: 'Invitations',
        count: notifications.filter((n) => n.category === 'Invitations').length,
      },
      {
        id: 'Results' as const,
        label: 'Results',
        count: notifications.filter((n) => n.category === 'Results').length,
      },
      {
        id: 'System' as const,
        label: 'System',
        count: notifications.filter((n) => n.category === 'System').length,
      },
    ],
    [notifications]
  );

  const visibleNotifications = useMemo(
    () =>
      activeTab === 'All'
        ? notifications
        : notifications.filter((item) => item.category === activeTab),
    [notifications, activeTab]
  );

  const handleMarkAllRead = async () => {
    if (!useLive) {
      markAllDemoRead();
      showToast({
        title: 'All notifications marked as read',
        description: 'Updated in local frontend state for this session.',
        type: 'success',
      });
      return;
    }
    const unread = liveItems.filter((n) => !n.read);
    try {
      await Promise.all(unread.map((n) => markRemoteNotificationRead(n.id, true)));
      setLiveItems((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast({
        title: 'All notifications marked as read',
        description: 'Synced with Cloud Firestore.',
        type: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Could not mark all read',
        description: err instanceof Error ? err.message : 'Please try again.',
        type: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Activity Alerts
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Notifications
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 tabular-nums">
            {unreadCount > 0
              ? `You have ${unreadCount} unread demo ${unreadCount === 1 ? 'notification' : 'notifications'}.`
              : 'You are all caught up on sample notifications.'}
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          disabled={unreadCount === 0}
          onClick={handleMarkAllRead}
          leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
        >
          Mark all as read
        </Button>
      </section>

      {!useLive && (
        <DemoBanner
          title="Local Notification Center"
          description="Read states and deletions update immediately in React state only. Sign in to view your real Firestore notifications."
        />
      )}

      {liveError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{liveError}</span>
        </div>
      )}

      <Tabs
        options={tabOptions}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Filter notifications by category"
      />

      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
          title="No notifications in this category"
          description="There are no sample alerts remaining here. Switch back to All or continue exploring elections."
          actionLabel={activeTab !== 'All' ? 'View All Categories' : undefined}
          onAction={activeTab !== 'All' ? () => setActiveTab('All') : undefined}
        />
      ) : (
        <div className="space-y-3">
          {visibleNotifications.map((item) => {
            const Icon = categoryIcons[item.category];
            return (
              <article
                key={item.id}
                className={cn(
                  'rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors',
                  item.read
                    ? 'bg-white/80 dark:bg-[#141B2D]/75 border-slate-200 dark:border-[#25304B]'
                    : 'bg-white dark:bg-[#141B2D] border-[#4338CA]/35 dark:border-[#22D3EE]/35'
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
                      item.read
                        ? 'bg-slate-100 dark:bg-[#1A243B] text-slate-500 dark:text-slate-400'
                        : 'bg-[#4338CA]/10 dark:bg-[#4F46E5]/25 text-[#4338CA] dark:text-[#22D3EE]'
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && (
                        <span
                          className="text-[11px] font-semibold text-[#4338CA] dark:text-[#22D3EE]"
                          aria-label="Unread"
                        >
                          Unread
                        </span>
                      )}
                      <Badge variant="neutral">{item.category}</Badge>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.timestamp}
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white">
                      {item.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.message}
                    </p>
                    {item.relatedElectionId && (
                      <div className="pt-1">
                        <Link
                          to={`/election/${item.relatedElectionId}`}
                          className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                        >
                          View Election
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                  {!item.read && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markNotificationRead(item.id)}
                      leftIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      Mark read
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      deleteNotification(item.id);
                      showToast({
                        title: 'Notification deleted',
                        description: 'Removed from local session state.',
                        type: 'info',
                      });
                    }}
                    aria-label={`Delete notification: ${item.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#25304B] text-slate-500 hover:text-[#DC2626] dark:text-slate-400 dark:hover:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
