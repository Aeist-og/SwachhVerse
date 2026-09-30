import React, { useState } from 'react';
import { useApp, AppProvider } from './context/AppContext';
import { AuthViews } from './components/auth/AuthViews';
import { TopAppBar } from './components/common/TopAppBar';
import { BottomNav } from './components/common/BottomNav';
import { NavigationDrawer } from './components/common/NavigationDrawer';
import { CitizenViews } from './components/citizen/CitizenViews';
import { WorkerViews } from './components/worker/WorkerViews';
import { SupervisorViews } from './components/supervisor/SupervisorViews';
import { ProcessingViews } from './components/processing/ProcessingViews';
import { AdminViews } from './components/admin/AdminViews';
import { NotificationsView } from './components/common/NotificationsView';
import { ProfileSection } from './components/common/ProfileSection';
import { SettingsSection } from './components/common/SettingsSection';

function AppContent() {
  const { 
    currentUser, 
    isAuthenticated, 
    isDrawerOpen, 
    setIsDrawerOpen 
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('home');

  // If role changes, reset tab to appropriate home/dashboard
  React.useEffect(() => {
    if (currentUser.role === 'citizen') setActiveTab('home');
    else setActiveTab('dashboard');
  }, [currentUser.role]);

  if (!isAuthenticated) {
    return <AuthViews />;
  }

  const renderActiveView = () => {
    if (activeTab === 'notifications') {
      return <NotificationsView onSelectCase={() => setActiveTab('cases')} />;
    }
    if (activeTab === 'profile_settings') {
      return <ProfileSection />;
    }
    if (activeTab === 'settings') {
      return <SettingsSection />;
    }

    switch (currentUser.role) {
      case 'citizen':
        return <CitizenViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'worker':
        return <WorkerViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'supervisor':
        return <SupervisorViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'processing':
        return <ProcessingViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'admin':
        return <AdminViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      default:
        return <CitizenViews activeTab={activeTab} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#17211D] flex flex-col justify-between w-full max-w-2xl mx-auto shadow-lg relative border-x border-gray-200">
      {/* Sliding Navigation Drawer */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setActiveTab('settings')}
        onOpenHelp={() => setActiveTab('settings')}
      />

      {/* Top App Bar */}
      <TopAppBar
        title={
          activeTab === 'notifications'
            ? 'Alerts & Notifications'
            : activeTab === 'profile_settings'
            ? 'Account & Settings'
            : activeTab === 'settings'
            ? 'App Settings'
            : 'SwachhVerse'
        }
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main View Content */}
      <main className="flex-1 overflow-y-auto">{renderActiveView()}</main>

      {/* Role-Aware Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
