import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  Role, 
  Case, 
  FieldTask, 
  WasteBatch, 
  NotificationItem, 
  UserProfile, 
  CaseStatus, 
  WasteCategory,
  TimelineEvent,
  SegregationBreakdown
} from '../types';
import { INITIAL_USERS, INITIAL_CASES, INITIAL_TASKS, INITIAL_BATCHES, INITIAL_NOTIFICATIONS } from '../data/mockData';
import { api } from '../services/api';

interface AppContextType {
  currentUser: UserProfile;
  switchRole: (role: Role) => void;
  isAuthenticated: boolean;
  login: (email: string, password?: string, role?: Role) => Promise<void>;
  register: (userData: { name: string; email: string; password?: string; role: Role; ward?: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (profileData: { name?: string; phone?: string; avatar?: string; ward?: string }) => Promise<void>;
  deactivateAccount: () => Promise<void>;

  cases: Case[];
  tasks: FieldTask[];
  batches: WasteBatch[];
  notifications: NotificationItem[];

  // Actions
  submitCase: (newCaseData: {
    title: string;
    description: string;
    category: WasteCategory;
    address: string;
    ward?: string;
    lat?: number;
    lng?: number;
    imageUrl: string;
    estimatedKg: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
  }) => Promise<Case>;

  verifyCase: (caseId: string, assignedWorkerId?: string, priority?: 'low' | 'medium' | 'high' | 'critical') => Promise<void>;
  rejectCase: (caseId: string, reason: string) => Promise<void>;
  updateTaskStatus: (taskId: string, status: 'in_route' | 'in_progress' | 'completed', photos?: { before?: string; after?: string }, collectedKg?: number) => Promise<void>;
  receiveAndSegregateBatch: (batchId: string, breakdown: SegregationBreakdown, disposalMethod: WasteBatch['disposalMethod'], facilityName: string) => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;

  // Realtime Status
  realtimeState: 'LIVE' | 'RECONNECTING' | 'OFFLINE';
  
  // Navigation Drawer state
  isDrawerOpen: boolean;
  setIsDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;

  // Phone Frame toggle state
  isPhoneFrame: boolean;
  setIsPhoneFrame: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    return (localStorage.getItem('swachhverse_role') as Role) || 'citizen';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('swachhverse_token');
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    return INITIAL_USERS[currentRole] || INITIAL_USERS.citizen;
  });

  const [cases, setCases] = useState<Case[]>(INITIAL_CASES);
  const [tasks, setTasks] = useState<FieldTask[]>(INITIAL_TASKS);
  const [batches, setBatches] = useState<WasteBatch[]>(INITIAL_BATCHES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [realtimeState, setRealtimeState] = useState<'LIVE' | 'RECONNECTING' | 'OFFLINE'>('LIVE');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(true);

  // Fetch initial data from backend API
  const refreshData = useCallback(async () => {
    if (!api.getToken()) return;

    try {
      const [casesRes, tasksRes, batchesRes, notifsRes] = await Promise.all([
        api.fetchCases().catch(() => ({ cases: INITIAL_CASES })),
        api.fetchTasks().catch(() => ({ tasks: INITIAL_TASKS })),
        api.fetchBatches().catch(() => ({ batches: INITIAL_BATCHES })),
        api.fetchNotifications().catch(() => ({ notifications: INITIAL_NOTIFICATIONS })),
      ]);

      if (casesRes?.cases) setCases(casesRes.cases);
      if (tasksRes?.tasks) setTasks(tasksRes.tasks);
      if (batchesRes?.batches) setBatches(batchesRes.batches);
      if (notifsRes?.notifications) setNotifications(notifsRes.notifications);
    } catch (err) {
      console.warn('Backend sync warning, using local cached state:', err);
    }
  }, []);

  // Restore Session on Mount
  useEffect(() => {
    const token = localStorage.getItem('swachhverse_token');
    if (token) {
      api.fetchMe()
        .then((res) => {
          setCurrentUser(res.user);
          setCurrentRole(res.user.role);
          setIsAuthenticated(true);
          refreshData();
          api.initRealtime((state) => setRealtimeState(state));
        })
        .catch(() => {
          // Fallback to local demo session if backend server is starting up
          setIsAuthenticated(true);
        });
    }
  }, [refreshData]);

  // Subscribe to Realtime SSE Events
  useEffect(() => {
    const unsubscribe = api.onRealtimeEvent((event) => {
      console.log('Realtime Event Received:', event.type);
      refreshData();
    });

    return () => {
      unsubscribe();
    };
  }, [refreshData]);

  const switchRole = async (role: Role) => {
    setCurrentRole(role);
    localStorage.setItem('swachhverse_role', role);
    const demoEmail = INITIAL_USERS[role]?.email || `demo.${role}@swachhverse.gov.in`;
    try {
      const res = await api.login(demoEmail, 'swachh2026', role);
      setCurrentUser(res.user);
      setIsAuthenticated(true);
      refreshData();
    } catch {
      setCurrentUser(INITIAL_USERS[role]);
      setIsAuthenticated(true);
    }
  };

  const login = async (email: string, password?: string, role: Role = 'citizen') => {
    try {
      const res = await api.login(email, password, role);
      setCurrentUser(res.user);
      setCurrentRole(res.user.role);
      setIsAuthenticated(true);
      refreshData();
      api.initRealtime((state) => setRealtimeState(state));
    } catch (err) {
      // Fallback for seamless demo
      setCurrentRole(role);
      setCurrentUser(INITIAL_USERS[role]);
      setIsAuthenticated(true);
    }
  };

  const register = async (userData: { name: string; email: string; password?: string; role: Role; ward?: string }) => {
    const res = await api.register(userData);
    setCurrentUser(res.user);
    setCurrentRole(res.user.role);
    setIsAuthenticated(true);
    refreshData();
    api.initRealtime((state) => setRealtimeState(state));
  };

  const logout = () => {
    api.setToken(null);
    setIsAuthenticated(false);
  };

  const handleUpdateProfile = async (profileData: { name?: string; phone?: string; avatar?: string; ward?: string }) => {
    try {
      const res = await api.updateProfile(profileData);
      setCurrentUser(res.user);
    } catch {
      setCurrentUser((prev) => ({ ...prev, ...profileData }));
    }
  };

  const handleDeactivateAccount = async () => {
    try {
      await api.deactivateAccount();
    } catch {
      // fallback
    }
    logout();
  };

  const submitCase = async (data: {
    title: string;
    description: string;
    category: WasteCategory;
    address: string;
    ward?: string;
    lat?: number;
    lng?: number;
    imageUrl: string;
    estimatedKg: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
  }): Promise<Case> => {
    try {
      const res = await api.createCase(data);
      refreshData();
      return res.case;
    } catch {
      const caseId = `SV-2026-${Math.floor(100 + Math.random() * 900)}`;
      const nowIso = new Date().toISOString();
      const newCase: Case = {
        id: caseId,
        title: data.title,
        description: data.description,
        category: data.category,
        status: 'submitted',
        location: {
          address: data.address,
          ward: data.ward || currentUser.ward,
          lat: data.lat || 12.9784,
          lng: data.lng || 77.6408,
        },
        reportedBy: { id: currentUser.id, name: currentUser.name, avatar: currentUser.avatar, phone: currentUser.phone },
        reportedAt: nowIso,
        imageUrl: data.imageUrl,
        estimatedKg: data.estimatedKg,
        priority: data.priority,
        timeline: [{ id: `TL-${Date.now()}`, title: 'Case Submitted', description: 'Reported by Citizen', timestamp: nowIso, actor: currentUser.name, actorRole: currentUser.role, status: 'submitted' }],
      };
      setCases((prev) => [newCase, ...prev]);
      return newCase;
    }
  };

  const verifyCase = async (caseId: string, assignedWorkerId = 'USR-WRK-04', priority = 'high') => {
    try {
      await api.verifyCase(caseId, assignedWorkerId, priority);
      refreshData();
    } catch {
      setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status: 'assigned' } : c)));
    }
  };

  const rejectCase = async (caseId: string, reason: string) => {
    try {
      await api.rejectCase(caseId, reason);
      refreshData();
    } catch {
      setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status: 'rejected' } : c)));
    }
  };

  const updateTaskStatus = async (
    taskId: string,
    status: 'in_route' | 'in_progress' | 'completed',
    photos?: { before?: string; after?: string },
    collectedKg?: number
  ) => {
    try {
      await api.updateTaskStatus(taskId, status, photos?.after, collectedKg);
      refreshData();
    } catch {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: status === 'completed' ? 'completed' : status } : t)));
    }
  };

  const receiveAndSegregateBatch = async (
    batchId: string,
    breakdown: SegregationBreakdown,
    disposalMethod: WasteBatch['disposalMethod'],
    facilityName: string
  ) => {
    try {
      await api.segregateBatch(batchId, breakdown, disposalMethod || 'recycling', facilityName);
      refreshData();
    } catch {
      setBatches((prev) => prev.map((b) => (b.id === batchId ? { ...b, status: 'processed' } : b)));
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
    } catch {
      // fallback
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
    } catch {
      // fallback
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        switchRole,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile: handleUpdateProfile,
        deactivateAccount: handleDeactivateAccount,
        cases,
        tasks,
        batches,
        notifications,
        submitCase,
        verifyCase,
        rejectCase,
        updateTaskStatus,
        receiveAndSegregateBatch,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        realtimeState,
        isDrawerOpen,
        setIsDrawerOpen,
        isPhoneFrame,
        setIsPhoneFrame,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
