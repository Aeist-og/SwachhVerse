import React from 'react';
import { Bell, ArrowLeft, ShieldCheck, RefreshCw, Smartphone, Monitor, Menu, Wifi } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';

interface TopAppBarProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  actionButton?: React.ReactNode;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  title,
  showBack = false,
  onBack,
  activeTab,
  setActiveTab,
  actionButton,
}) => {
  const { 
    currentUser, 
    switchRole, 
    notifications, 
    setIsDrawerOpen,
    realtimeState 
  } = useApp();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const roleLabels: Record<Role, { name: string; tag: string; bg: string }> = {
    citizen: { name: 'Citizen', tag: 'Civic Member', bg: 'bg-[#176B4D] text-white' },
    worker: { name: 'Field Worker', tag: 'Sanitation Duty', bg: 'bg-[#248F82] text-white' },
    supervisor: { name: 'Supervisor', tag: 'Zone Inspection', bg: 'bg-[#E8A93A] text-slate-900 font-semibold' },
    processing: { name: 'Operator', tag: 'MRF Processing', bg: 'bg-purple-700 text-white' },
    admin: { name: 'Admin', tag: 'Municipal Auth', bg: 'bg-slate-800 text-white' },
  };

  const currentRoleInfo = roleLabels[currentUser.role];

  return (
    <header className="sticky top-0 z-30 bg-[#176B4D] text-white shadow-md">
      {/* Android Status Bar Simulation */}
      <div className="flex items-center justify-between px-4 pt-1.5 text-[10px] font-medium tracking-wide text-emerald-100 opacity-90 select-none border-b border-emerald-700/40 pb-1">
        <span>09:41 AM</span>

        {/* Connection status badge */}
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${
            realtimeState === 'LIVE' ? 'bg-emerald-300 animate-pulse' : 'bg-amber-400'
          }`} />
          <span className="text-[9px] uppercase font-bold text-emerald-200">{realtimeState}</span>
        </div>

        <div className="flex items-center gap-2">
          <span>SwachhBharat</span>
          <span>5G</span>
          <span>100%</span>
        </div>
      </div>

      {/* Main Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {showBack ? (
            <button
              onClick={onBack}
              className="p-1.5 -ml-1 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
          ) : (
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white leading-tight">
                {title || 'SwachhVerse'}
              </h1>
              <p className="text-[10px] text-emerald-200/90 font-medium tracking-wide uppercase">
                {currentUser.ward.split('-')[0]}
              </p>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          {/* Quick Role Switcher dropdown */}
          <div className="relative group">
            <button
              className={`text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium border border-white/20 transition-all ${currentRoleInfo.bg}`}
              title="Switch role persona for testing"
            >
              <span className="capitalize">{currentRoleInfo.name}</span>
              <RefreshCw className="w-3 h-3 opacity-80" />
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 text-gray-800 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all z-50">
              <div className="px-3 py-1.5 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Switch Role Persona
              </div>
              {(['citizen', 'worker', 'supervisor', 'processing', 'admin'] as Role[]).map((r) => (
                <button
                  key={r}
                  onClick={() => switchRole(r)}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-emerald-50 transition-colors ${
                    currentUser.role === r ? 'font-bold text-[#176B4D] bg-emerald-50/60' : 'text-gray-700'
                  }`}
                >
                  <span className="capitalize">{r === 'processing' ? 'Processing Operator' : r === 'admin' ? 'Admin / Municipal' : r}</span>
                  {currentUser.role === r && <span className="w-1.5 h-1.5 rounded-full bg-[#176B4D]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Action button if provided */}
          {actionButton}

          {/* Notification Icon */}
          {setActiveTab && (
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors text-white"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E8A93A] text-[#17211D] text-[10px] font-bold flex items-center justify-center border-2 border-[#176B4D]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
