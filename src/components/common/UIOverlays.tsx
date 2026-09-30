import React from 'react';
import { X, AlertTriangle, Inbox, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, subtitle, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs animate-fade-in">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Sheet Content */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl shadow-2xl p-5 border-t border-gray-100 max-h-[85vh] overflow-y-auto z-10 animate-slide-up">
        {/* Drag handle pill */}
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />

        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-[#17211D]">{title}</h3>
            {subtitle && <p className="text-xs text-[#66736C] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'warning';
  isLoading?: boolean;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl border border-gray-100 animate-scale-up">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2.5 rounded-2xl ${
            variant === 'danger' ? 'bg-red-100 text-[#C94A4A]' : variant === 'warning' ? 'bg-amber-100 text-[#D99A21]' : 'bg-emerald-100 text-[#176B4D]'
          }`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#17211D]">{title}</h3>
        </div>

        <p className="text-xs text-[#66736C] leading-relaxed mb-5">{message}</p>

        <div className="flex items-center gap-2 justify-end">
          <SecondaryButton size="sm" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-8 text-center my-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#176B4D] flex items-center justify-center mx-auto mb-3">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <h3 className="text-sm font-bold text-[#17211D] mb-1">{title}</h3>
      <p className="text-xs text-[#66736C] max-w-xs mx-auto mb-4">{description}</p>
      {actionLabel && onAction && (
        <PrimaryButton size="sm" onClick={onAction}>
          {actionLabel}
        </PrimaryButton>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading sanitation records...' }) => {
  return (
    <div className="p-8 text-center">
      <div className="w-8 h-8 border-3 border-[#176B4D] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
      <p className="text-xs font-medium text-[#66736C]">{message}</p>
    </div>
  );
};

export const ErrorState: React.FC<{ title?: string; message: string; onRetry?: () => void }> = ({
  title = 'Service Unavailable',
  message,
  onRetry,
}) => {
  return (
    <div className="bg-red-50/70 rounded-2xl border border-red-200 p-4 text-center my-4">
      <AlertCircle className="w-8 h-8 text-[#C94A4A] mx-auto mb-2" />
      <h4 className="text-xs font-bold text-red-900 mb-1">{title}</h4>
      <p className="text-xs text-red-700 mb-3">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Connection
        </button>
      )}
    </div>
  );
};
