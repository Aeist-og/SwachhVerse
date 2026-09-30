import React from 'react';
import { Bell, CheckCheck, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationItemView } from './NotificationItemView';
import { EmptyState } from './UIOverlays';

export const NotificationsView: React.FC<{ onSelectCase?: (caseId: string) => void }> = ({ onSelectCase }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useApp();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Notifications & Alerts</h2>
          <p className="text-xs text-[#66736C]">Real-time updates on ward sanitation & tasks</p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsAsRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B4D] hover:underline bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="No Notifications"
          description="You are all caught up! Updates regarding your reported cases or field tasks will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((notif) => (
            <NotificationItemView
              key={notif.id}
              notification={notif}
              onMarkRead={markNotificationAsRead}
              onSelectCase={onSelectCase}
            />
          ))}
        </div>
      )}
    </div>
  );
};
