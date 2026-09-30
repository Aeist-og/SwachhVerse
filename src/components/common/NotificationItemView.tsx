import React from 'react';
import { Bell, CheckCircle, AlertTriangle, Gift, ArrowRight } from 'lucide-react';
import { NotificationItem } from '../../types';

interface NotificationItemViewProps {
  notification: NotificationItem;
  onMarkRead: (id: string) => void;
  onSelectCase?: (caseId: string) => void;
}

export const NotificationItemView: React.FC<NotificationItemViewProps> = ({
  notification,
  onMarkRead,
  onSelectCase,
}) => {
  const formattedTime = new Date(notification.timestamp).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'reward':
        return <Gift className="w-4 h-4 text-[#E8A93A]" />;
      case 'system_alert':
        return <AlertTriangle className="w-4 h-4 text-[#D99A21]" />;
      case 'task_assigned':
        return <CheckCircle className="w-4 h-4 text-[#248F82]" />;
      default:
        return <Bell className="w-4 h-4 text-[#176B4D]" />;
    }
  };

  return (
    <div
      onClick={() => {
        onMarkRead(notification.id);
        if (notification.caseId && onSelectCase) {
          onSelectCase(notification.caseId);
        }
      }}
      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
        notification.read
          ? 'bg-white border-gray-200/80'
          : 'bg-emerald-50/50 border-emerald-200 shadow-2xs font-medium'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl shrink-0 ${notification.read ? 'bg-gray-100' : 'bg-white shadow-2xs border border-emerald-200'}`}>
          {getIcon(notification.type)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-1">
            <h4 className="text-xs font-bold text-[#17211D] truncate">{notification.title}</h4>
            <span className="text-[10px] text-gray-400 shrink-0">{formattedTime}</span>
          </div>

          <p className="text-xs text-[#66736C] leading-relaxed">{notification.message}</p>

          {notification.caseId && (
            <div className="mt-2 text-[11px] font-semibold text-[#176B4D] inline-flex items-center gap-1 hover:underline">
              <span>View Case #{notification.caseId}</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          )}
        </div>

        {!notification.read && (
          <span className="w-2 h-2 rounded-full bg-[#176B4D] shrink-0 mt-1" />
        )}
      </div>
    </div>
  );
};
