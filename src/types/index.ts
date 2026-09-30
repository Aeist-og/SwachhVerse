export type Role = 'citizen' | 'worker' | 'supervisor' | 'processing' | 'admin';

export type CaseStatus = 
  | 'submitted'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'action_completed'
  | 'processing'
  | 'resolved'
  | 'reopened'
  | 'rejected';

export type WasteCategory = 'dry' | 'wet' | 'e_waste' | 'hazardous' | 'construction' | 'overflow_bin';

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  actorRole: Role;
  status: CaseStatus;
  badge?: string;
  attachmentUrl?: string;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  category: WasteCategory;
  status: CaseStatus;
  location: {
    address: string;
    ward: string;
    lat: number;
    lng: number;
  };
  reportedBy: {
    id: string;
    name: string;
    avatar?: string;
    phone?: string;
  };
  reportedAt: string;
  imageUrl: string;
  estimatedKg: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  fieldTaskId?: string;
  wasteBatchId?: string;
  verifiedAt?: string;
  resolvedAt?: string;
  timeline: TimelineEvent[];
}

export interface FieldTask {
  id: string;
  caseId: string;
  workerId: string;
  workerName: string;
  title: string;
  category: WasteCategory;
  location: {
    address: string;
    ward: string;
    lat: number;
    lng: number;
  };
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_route' | 'in_progress' | 'completed';
  assignedAt: string;
  completedAt?: string;
  beforePhoto?: string;
  afterPhoto?: string;
  collectedKg?: number;
  wasteBatchId?: string;
  notes?: string;
}

export interface SegregationBreakdown {
  plasticKg: number;
  organicKg: number;
  metalKg: number;
  paperKg: number;
  eWasteKg: number;
  hazardKg: number;
  inertLandfillKg: number;
}

export interface WasteBatch {
  id: string;
  caseId: string;
  taskId: string;
  collectedBy: string;
  pickupWard: string;
  category: WasteCategory;
  weightKg: number;
  status: 'in_transit' | 'at_facility' | 'segregated' | 'processed';
  dispatchedAt: string;
  receivedAt?: string;
  processedAt?: string;
  segregationBreakdown?: SegregationBreakdown;
  disposalMethod?: 'recycling' | 'composting' | 'waste_to_energy' | 'biogas' | 'hazardous_incineration' | 'sanitary_landfill';
  facilityName?: string;
  recoveryRate?: number; // e.g., 92%
  co2DivertedKg?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'case_update' | 'task_assigned' | 'reward' | 'system_alert' | 'batch_ready';
  caseId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  phone: string;
  ward: string;
  points: number;
  badge: string;
  impactKg: number;
  streakDays: number;
}

export interface RewardItem {
  id: string;
  title: string;
  partner: string;
  pointsRequired: number;
  code: string;
  category: string;
  discount: string;
  expiry: string;
  icon: string;
}
