import React from 'react';
import { 
  X, 
  Home, 
  PlusCircle, 
  ClipboardList, 
  Bell, 
  User, 
  Settings, 
  LayoutDashboard, 
  CheckSquare, 
  Map, 
  Boxes, 
  History, 
  BarChart3, 
  HelpCircle, 
  Info, 
  LogOut, 
  ShieldCheck, 
  Flame, 
  Sparkles,
  Users,
  Layers,
  Recycle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSettings?: () => void;
  onOpenHelp?: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  onOpenSettings,
  onOpenHelp,
}) => {
  const { currentUser, logout, notifications } = useApp();

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  interface MenuItem {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: number;
    action?: () => void;
  }

  const getMenuItems = (role: Role): MenuItem[] => {
    switch (role) {
      case 'citizen':
        return [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'report', label: 'Report Issue', icon: PlusCircle },
          { id: 'cases', label: 'My Cases', icon: ClipboardList },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile & Rewards', icon: User },
        ];
      case 'worker':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'supervisor':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'cases', label: 'Verification Cases', icon: ClipboardList },
          { id: 'map', label: 'Precinct GIS Map', icon: Map },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile & Settings', icon: User },
        ];
      case 'processing':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'batches', label: 'Inbound Batches', icon: Boxes },
          { id: 'history', label: 'Recovery History', icon: History },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'cases', label: 'Master Registry', icon: ClipboardList },
          { id: 'map', label: 'City Map & Hotspots', icon: Map },
          { id: 'analytics', label: 'Analytics & Waste Flow', icon: BarChart3 },
          { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems(currentUser.role);

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      {/* Drawer Panel */}
      <aside className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-right">
        {/* Drawer Header */}
        <div className="bg-[#176B4D] text-white p-5 border-b border-emerald-700/50 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mt-2">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-300 shadow-md"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white leading-tight truncate">{currentUser.name}</h3>
              <p className="text-[11px] text-emerald-200 truncate">{currentUser.email}</p>
              <span className="inline-block text-[10px] bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded-full font-semibold border border-emerald-600 uppercase tracking-wider mt-1">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-emerald-700/60 flex items-center justify-between text-xs text-emerald-100 font-medium">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              {currentUser.ward.split('-')[0]}
            </span>
            {currentUser.role === 'citizen' && (
              <span className="flex items-center gap-1 font-bold text-[#E8A93A]">
                <Sparkles className="w-3.5 h-3.5" />
                {currentUser.points} pts
              </span>
            )}
          </div>
        </div>

        {/* Menu Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Navigation Menu
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#176B4D]/10 text-[#176B4D] font-bold shadow-2xs'
                    : 'text-[#17211D] hover:bg-gray-100 hover:text-[#176B4D]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#176B4D]' : 'text-gray-500'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#E8A93A] text-slate-900 text-[10px] font-extrabold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Drawer Footer */}
        <div className="p-3 border-t border-gray-200 bg-[#F6F8F6] space-y-1">
          <button
            onClick={() => {
              if (onOpenSettings) onOpenSettings();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <Settings className="w-4 h-4 text-gray-500" />
            <span>Settings & Preferences</span>
          </button>

          <button
            onClick={() => {
              if (onOpenHelp) onOpenHelp();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-gray-500" />
            <span>Help & Municipal Guidelines</span>
          </button>

          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#C94A4A] hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
