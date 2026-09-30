import { 
  Role, 
  Case, 
  FieldTask, 
  WasteBatch, 
  NotificationItem, 
  UserProfile, 
  WasteCategory,
  SegregationBreakdown 
} from '../types';

class ApiService {
  private token: string | null = null;
  private sse: EventSource | null = null;
  private realtimeListeners: ((event: { type: string; payload: any }) => void)[] = [];
  private connectionStateListener: ((state: 'LIVE' | 'RECONNECTING' | 'OFFLINE') => void) | null = null;

  constructor() {
    this.token = localStorage.getItem('swachhverse_token');
  }

  public setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('swachhverse_token', token);
      this.initRealtime();
    } else {
      localStorage.removeItem('swachhverse_token');
      this.disconnectRealtime();
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(endpoint, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        this.setToken(null);
        throw new Error('Session expired. Please sign in again.');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: Request failed`);
      }

      return await response.json();
    } catch (err: any) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  }

  // --- AUTH ENDPOINTS ---
  public async login(email: string, password?: string, role: Role = 'citizen'): Promise<{ token: string; user: UserProfile }> {
    const data = await this.request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
    this.setToken(data.token);
    return data;
  }

  public async register(userData: { name: string; email: string; password?: string; role: Role; ward?: string }): Promise<{ token: string; user: UserProfile }> {
    const data = await this.request<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    this.setToken(data.token);
    return data;
  }

  public async fetchMe(): Promise<{ user: UserProfile }> {
    return this.request<{ user: UserProfile }>('/api/auth/me');
  }

  public async updateProfile(profileData: { name?: string; phone?: string; avatar?: string; ward?: string }): Promise<{ user: UserProfile }> {
    return this.request<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  public async deactivateAccount(): Promise<{ message: string }> {
    const result = await this.request<{ message: string }>('/api/auth/deactivate', { method: 'POST' });
    this.setToken(null);
    return result;
  }

  // --- CASES ENDPOINTS ---
  public async fetchCases(): Promise<{ cases: Case[] }> {
    return this.request<{ cases: Case[] }>('/api/cases');
  }

  public async createCase(caseData: {
    title: string;
    description: string;
    category: WasteCategory;
    address: string;
    ward?: string;
    lat?: number;
    lng?: number;
    imageUrl: string;
    estimatedKg: number;
    priority: string;
  }): Promise<{ case: Case }> {
    return this.request<{ case: Case }>('/api/cases', {
      method: 'POST',
      body: JSON.stringify(caseData),
    });
  }

  public async verifyCase(caseId: string, assignedWorkerId: string, priority: string): Promise<{ case: Case; task: FieldTask }> {
    return this.request<{ case: Case; task: FieldTask }>(`/api/cases/${caseId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ assignedWorkerId, priority }),
    });
  }

  public async rejectCase(caseId: string, reason: string): Promise<{ case: Case }> {
    return this.request<{ case: Case }>(`/api/cases/${caseId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // --- TASKS ENDPOINTS ---
  public async fetchTasks(): Promise<{ tasks: FieldTask[] }> {
    return this.request<{ tasks: FieldTask[] }>('/api/tasks');
  }

  public async updateTaskStatus(
    taskId: string, 
    status: 'in_route' | 'in_progress' | 'completed', 
    afterPhoto?: string, 
    collectedKg?: number
  ): Promise<{ task: FieldTask; case: Case }> {
    return this.request<{ task: FieldTask; case: Case }>(`/api/tasks/${taskId}/update`, {
      method: 'POST',
      body: JSON.stringify({ status, afterPhoto, collectedKg }),
    });
  }

  // --- BATCHES ENDPOINTS ---
  public async fetchBatches(): Promise<{ batches: WasteBatch[] }> {
    return this.request<{ batches: WasteBatch[] }>('/api/batches');
  }

  public async segregateBatch(
    batchId: string,
    segregationBreakdown: SegregationBreakdown,
    disposalMethod: string,
    facilityName: string
  ): Promise<{ batch: WasteBatch; case: Case }> {
    return this.request<{ batch: WasteBatch; case: Case }>(`/api/batches/${batchId}/segregate`, {
      method: 'POST',
      body: JSON.stringify({ segregationBreakdown, disposalMethod, facilityName }),
    });
  }

  // --- NOTIFICATIONS ENDPOINTS ---
  public async fetchNotifications(): Promise<{ notifications: NotificationItem[] }> {
    return this.request<{ notifications: NotificationItem[] }>('/api/notifications');
  }

  public async markNotificationRead(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/notifications/${id}/read`, { method: 'POST' });
  }

  public async markAllNotificationsRead(): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>('/api/notifications/read-all', { method: 'POST' });
  }

  // --- REALTIME SSE SUBSCRIPTION SAFETY ---
  public initRealtime(onStateChange?: (state: 'LIVE' | 'RECONNECTING' | 'OFFLINE') => void) {
    if (!this.token) return;
    this.disconnectRealtime();

    if (onStateChange) this.connectionStateListener = onStateChange;

    if (this.connectionStateListener) this.connectionStateListener('RECONNECTING');

    try {
      this.sse = new EventSource(`/api/realtime?token=${encodeURIComponent(this.token)}`);

      this.sse.onopen = () => {
        if (this.connectionStateListener) this.connectionStateListener('LIVE');
      };

      this.sse.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data);
          this.realtimeListeners.forEach((fn) => fn(event));
        } catch (err) {
          console.error('SSE Message parse error:', err);
        }
      };

      this.sse.onerror = () => {
        if (this.connectionStateListener) this.connectionStateListener('OFFLINE');
      };
    } catch (err) {
      if (this.connectionStateListener) this.connectionStateListener('OFFLINE');
    }
  }

  public onRealtimeEvent(listener: (event: { type: string; payload: any }) => void) {
    this.realtimeListeners.push(listener);
    return () => {
      this.realtimeListeners = this.realtimeListeners.filter((fn) => fn !== listener);
    };
  }

  public disconnectRealtime() {
    if (this.sse) {
      this.sse.close();
      this.sse = null;
    }
  }
}

export const api = new ApiService();
