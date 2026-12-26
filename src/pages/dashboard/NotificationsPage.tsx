import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { DEMO_NOTIFICATIONS } from '../../constants/demoData';
import { formatElectionDate } from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { cn } from '../../utils/cn';

export const NotificationsPage: React.FC = () => {
  useDocumentTitle('Notifications');
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);

  const unreadCount = items.filter((item) => !item.read).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: !item.read } : item))
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
            Notifications
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            {unreadCount} unread · Updates stay in memory during Part 1 preview.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
        >
          Mark all read
        </Button>
      </div>

      <DemoBanner
        title="DEMO DATA — Sample Notifications"
        description="Real-time election reminders and invitation alerts will be powered by Firebase in a future phase."
      />

      <Card padding="none" className="divide-y divide-slate-200/80 dark:divide-[#24324B]">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'p-5 flex items-start justify-between gap-4 transition-colors',
              !item.read && 'bg-[#3157D5]/[0.03] dark:bg-[#3157D5]/[0.07]'
            )}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className={cn(
                  'mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg shrink-0',
                  item.read
                    ? 'bg-slate-100 dark:bg-[#1B2840] text-slate-500 dark:text-slate-400'
                    : 'bg-[#3157D5]/12 text-[#3157D5] dark:bg-[#3157D5]/25 dark:text-[#93ADFF]'
                )}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-semibold text-[#14213D] dark:text-white">
                  {item.title}
                  {!item.read && (
                    <span className="ml-2 text-xs font-medium text-[#3157D5] dark:text-[#93ADFF]">
                      Unread
                    </span>
                  )}
                </p>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.message}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatElectionDate(item.createdAt)} · DEMO DATA
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleRead(item.id)}
              className="text-xs font-medium text-[#3157D5] dark:text-[#93ADFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.read ? 'Mark unread' : 'Mark read'}
            </button>
          </div>
        ))}
      </Card>
    </div>
  );
};
