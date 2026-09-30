import React from 'react';
import { CheckCircle2, Circle, Clock, User, ShieldCheck, Factory, Truck, FileCheck } from 'lucide-react';
import { TimelineEvent } from '../../types';
import { StatusChip } from './StatusChip';

interface TimelineItemProps {
  event: TimelineEvent;
  isLast?: boolean;
}

export const TimelineItemView: React.FC<TimelineItemProps> = ({ event, isLast = false }) => {
  const formattedTime = new Date(event.timestamp).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const getActorIcon = (role: string) => {
    switch (role) {
      case 'citizen':
        return <User className="w-3.5 h-3.5 text-blue-600" />;
      case 'supervisor':
        return <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />;
      case 'worker':
        return <Truck className="w-3.5 h-3.5 text-[#248F82]" />;
      case 'processing':
        return <Factory className="w-3.5 h-3.5 text-purple-600" />;
      case 'admin':
        return <FileCheck className="w-3.5 h-3.5 text-[#176B4D]" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-gray-500" />;
    }
  };

  return (
    <div className="relative flex gap-3 pb-6 last:pb-0">
      {/* Vertical line connecting events */}
      {!isLast && (
        <span
          className="absolute top-6 left-3.5 -ml-px h-full w-0.5 bg-gray-200"
          aria-hidden="true"
        />
      )}

      {/* Circle Marker */}
      <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-300 shadow-xs">
        {getActorIcon(event.actorRole)}
      </div>

      {/* Content */}
      <div className="flex-1 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h4 className="text-xs font-bold text-[#17211D]">{event.title}</h4>
          <StatusChip status={event.status} size="sm" />
        </div>

        <p className="text-xs text-[#66736C] leading-relaxed mb-2">{event.description}</p>

        {event.attachmentUrl && (
          <div className="my-2 rounded-xl overflow-hidden h-24 bg-gray-100 border border-gray-200">
            <img src={event.attachmentUrl} alt="Event evidence" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[10px] text-gray-400">
          <span className="font-medium text-gray-600">{event.actor} ({event.actorRole})</span>
          <span>{formattedTime}</span>
        </div>
      </div>
    </div>
  );
};
