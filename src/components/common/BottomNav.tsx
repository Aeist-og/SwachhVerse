import React from 'react';
import { 
  Home, 
  PlusCircle, 
  ClipboardList, 
  Bell, 
  User, 
  LayoutDashboard, 
  CheckSquare, 
  Map, 
  Boxes, 
  History, 
  BarChart3 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, notifications } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  interface NavItem {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: number;
  }

  const getNavItems = (role: Role): NavItem[] => {
    switch (role) {
      case 'citizen':
        return [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'report', label: 'Report', icon: PlusCircle },
          { id: 'cases', label: 'Cases', icon: ClipboardList },
          { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'worker':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare },
          { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'supervisor':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'cases', label: 'Cases', icon: ClipboardList },
          { id: 'map', label: 'Precinct Map', icon: Map },
          { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'processing':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'batches', label: 'Batches', icon: Boxes },
          { id: 'history', label: 'History', icon: History },
          { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'cases', label: 'Cases', icon: ClipboardList },
          { id: 'map', label: 'City Map', icon: Map },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'profile', label: 'Profile', icon: User },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems(currentUser.role);

  return (
    <nav className="sticky bottom-0 z-30 bg-white border-t border-gray-200/80 shadow-lg px-2 py-1.5 pb-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isHighlight = item.id === 'report';

          if (isHighlight) {
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center -mt-5 focus:outline-none group"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform group-active:scale-95 ${
                  isActive ? 'bg-[#0E4B38] ring-4 ring-[#176B4D]/20' : 'bg-[#176B4D] hover:bg-[#0E4B38]'
                }`}>
                  <PlusCircle className="w-6 h-6 stroke-[2.2]" />
                </div>
                <span className={`text-[10px] font-semibold mt-1 ${isActive ? 'text-[#176B4D]' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive ? 'text-[#176B4D] font-bold' : 'text-[#66736C] hover:text-[#17211D]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.3]' : 'stroke-[1.75]'}`} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E8A93A] text-[#17211D] text-[9px] font-bold flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] tracking-tight mt-1 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-4 h-0.5 bg-[#176B4D] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
