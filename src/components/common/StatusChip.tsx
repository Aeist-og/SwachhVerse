import React from 'react';
import { CaseStatus } from '../../types';

interface StatusChipProps {
  status: CaseStatus | 'pending' | 'in_route' | 'completed' | 'in_transit' | 'at_facility' | 'segregated' | 'processed';
  size?: 'sm' | 'md' | 'lg';
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'md' }) => {
  const getStatusConfig = (s: string) => {
    switch (s) {
      case 'submitted':
        return {
          label: 'Submitted',
          bg: 'bg-[#3978A8]/10 text-[#3978A8] border-[#3978A8]/20',
          dot: 'bg-[#3978A8]',
        };
      case 'verified':
        return {
          label: 'Verified',
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-600',
        };
      case 'assigned':
        return {
          label: 'Assigned',
          bg: 'bg-[#E8A93A]/15 text-[#B87A14] border-[#E8A93A]/30',
          dot: 'bg-[#E8A93A]',
        };
      case 'in_progress':
      case 'in_route':
        return {
          label: s === 'in_route' ? 'En Route' : 'In Progress',
          bg: 'bg-[#248F82]/10 text-[#248F82] border-[#248F82]/30',
          dot: 'bg-[#248F82] animate-pulse',
        };
      case 'action_completed':
        return {
          label: 'Action Completed',
          bg: 'bg-[#2E8B57]/10 text-[#2E8B57] border-[#2E8B57]/30',
          dot: 'bg-[#2E8B57]',
        };
      case 'processing':
      case 'in_transit':
      case 'at_facility':
      case 'segregated':
        return {
          label: s === 'processing' ? 'Processing' : s.replace('_', ' ').toUpperCase(),
          bg: 'bg-purple-50 text-purple-700 border-purple-200',
          dot: 'bg-purple-600',
        };
      case 'resolved':
      case 'completed':
      case 'processed':
        return {
          label: s === 'resolved' ? 'Resolved' : 'Completed',
          bg: 'bg-[#176B4D]/10 text-[#176B4D] border-[#176B4D]/30 font-medium',
          dot: 'bg-[#176B4D]',
        };
      case 'reopened':
        return {
          label: 'Reopened',
          bg: 'bg-amber-100 text-amber-900 border-amber-300',
          dot: 'bg-amber-600',
        };
      case 'rejected':
        return {
          label: 'Rejected',
          bg: 'bg-[#C94A4A]/10 text-[#C94A4A] border-[#C94A4A]/20',
          dot: 'bg-[#C94A4A]',
        };
      default:
        return {
          label: s,
          bg: 'bg-gray-100 text-gray-700 border-gray-200',
          dot: 'bg-gray-500',
        };
    }
  };

  const config = getStatusConfig(status);

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border transition-all ${config.bg} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
};
