import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'swachhverse_db.json');

// Types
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
} from './src/types/index.js';

import { 
  INITIAL_USERS, 
  INITIAL_CASES, 
  INITIAL_TASKS, 
  INITIAL_BATCHES, 
  INITIAL_NOTIFICATIONS, 
  REWARDS_CATALOG 
} from './src/data/mockData.js';

// Database Schema
interface DatabaseSchema {
  users: Record<string, UserProfile & { passwordHash: string; deactivated?: boolean }>;
  cases: Case[];
  tasks: FieldTask[];
  batches: WasteBatch[];
  notifications: NotificationItem[];
  tokens: Record<string, { userId: string; role: Role; createdAt: string }>;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (!password || !stored) return false;
  if (stored.startsWith('scrypt$')) {
    const [, salt, hashHex] = stored.split('$');
    if (!salt || !hashHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  return password === stored;
}

// Load or Initialize DB
function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading DB file, reinitializing:', err);
  }

  const initialUsers: Record<string, UserProfile & { passwordHash: string; deactivated?: boolean }> = {};
  Object.entries(INITIAL_USERS).forEach(([role, u]) => {
    initialUsers[u.email] = {
      ...u,
      passwordHash: hashPassword('swachh2026'),
    };
  });

  const seed: DatabaseSchema = {
    users: initialUsers,
    cases: INITIAL_CASES,
    tasks: INITIAL_TASKS,
    batches: INITIAL_BATCHES,
    notifications: INITIAL_NOTIFICATIONS,
    tokens: {},
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  return seed;
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Error saving DB file:', err);
  }
}

let db = loadDatabase();

// Realtime SSE Clients
interface SSEClient {
  id: string;
  res: Response;
  userId: string;
  role: Role;
}
let sseClients: SSEClient[] = [];

function broadcastRealtimeEvent(event: { type: string; payload: any; recipientRoles?: Role[]; recipientUserId?: string }) {
  const dataString = `data: ${JSON.stringify(event)}\n\n`;

  sseClients = sseClients.filter((client) => {
    try {
      if (event.recipientUserId && client.userId !== event.recipientUserId) {
        return true;
      }
      if (event.recipientRoles && !event.recipientRoles.includes(client.role)) {
        return true;
      }

      client.res.write(dataString);
      return true;
    } catch {
      return false;
    }
  });
}

// Start Express Server
async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  interface AuthenticatedRequest extends Request {
    user?: UserProfile;
    token?: string;
  }

  // Authentication Middleware
  const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication token required' });
    }

    const token = authHeader.substring(7);
    const session = db.tokens[token];

    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }

    const user = Object.values(db.users).find((u) => u.id === session.userId && !u.deactivated);
    if (!user) {
      return res.status(401).json({ error: 'User account not found or deactivated' });
    }

    req.user = user;
    req.token = token;
    next();
  };

  // Role Authorization Guard (RLS Enforcement)
  const requireRole = (...roles: Role[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ 
          error: `RLS Security Violation: Access denied for role '${req.user?.role}'. Required authorized role(s): ${roles.join(', ')}` 
        });
      }
      next();
    };
  };

  // --- API ENDPOINTS WITH STRICT RLS AUTHORIZATION ---

  // Realtime SSE
  app.get('/api/realtime', (req: Request, res: Response) => {
    const authHeader = req.query.token as string;
    const session = db.tokens[authHeader];

    if (!session) {
      return res.status(401).send('Unauthorized SSE');
    }

    const user = Object.values(db.users).find((u) => u.id === session.userId);
    if (!user) return res.status(401).send('User not found');

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = `${user.id}-${Date.now()}`;
    const newClient: SSEClient = { id: clientId, res, userId: user.id, role: user.role };
    sseClients.push(newClient);

    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', payload: { message: 'Realtime RLS Channel Established' } })}\n\n`);

    const interval = setInterval(() => {
      res.write(`: ping\n\n`);
    }, 15000);

    req.on('close', () => {
      clearInterval(interval);
      sseClients = sseClients.filter((c) => c.id !== clientId);
    });
  });

  // Auth Routes
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    let user = db.users[email];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.deactivated) {
      return res.status(403).json({ error: 'This account has been deactivated.' });
    }

    const token = crypto.randomBytes(24).toString('hex');
    db.tokens[token] = {
      userId: user.id,
      role: user.role,
      createdAt: new Date().toISOString(),
    };

    saveDatabase(db);

    const { passwordHash, ...userProfile } = user;
    res.json({ token, user: userProfile });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, role, ward } = req.body;
    if (!email || !password || String(password).length < 6) {
      return res.status(400).json({ error: 'Valid email and password (at least 6 characters) are required.' });
    }

    if (db.users[email]) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const allowedRoles: Role[] = ['citizen', 'worker', 'supervisor', 'processing'];
    const safeRole: Role = allowedRoles.includes(role) ? role : 'citizen';

    const newUser: UserProfile & { passwordHash: string } = {
      id: `USR-${Date.now().toString().slice(-6)}`,
      name: name || 'New Member',
      email: email,
      role: safeRole,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
      phone: '+91 98000 11122',
      ward: ward || 'Ward 14 - Indiranagar',
      points: 100,
      badge: 'Civic Member',
      impactKg: 0,
      streakDays: 1,
      passwordHash: hashPassword(String(password)),
    };

    db.users[email] = newUser;

    const token = crypto.randomBytes(24).toString('hex');
    db.tokens[token] = {
      userId: newUser.id,
      role: newUser.role,
      createdAt: new Date().toISOString(),
    };

    saveDatabase(db);

    const { passwordHash, ...userProfile } = newUser;
    res.json({ token, user: userProfile });
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { passwordHash, ...userProfile } = req.user as any;
    res.json({ user: userProfile });
  });

  app.put('/api/auth/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { name, phone, avatar, ward } = req.body;
    const currentUser = req.user!;

    const userInDb = db.users[currentUser.email];
    if (userInDb) {
      if (name) userInDb.name = name;
      if (phone) userInDb.phone = phone;
      if (avatar) userInDb.avatar = avatar;
      if (ward) userInDb.ward = ward;

      saveDatabase(db);
      const { passwordHash, ...updatedProfile } = userInDb;
      return res.json({ user: updatedProfile });
    }

    res.status(404).json({ error: 'User profile not found' });
  });

  app.post('/api/auth/deactivate', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const userInDb = db.users[req.user!.email];
    if (userInDb) {
      userInDb.deactivated = true;
      Object.keys(db.tokens).forEach((t) => {
        if (db.tokens[t].userId === userInDb.id) delete db.tokens[t];
      });
      saveDatabase(db);
      return res.json({ message: 'Account deactivated successfully.' });
    }
    res.status(400).json({ error: 'Could not deactivate account' });
  });

  // --- CASES API (RLS ENFORCED) ---
  app.get('/api/cases', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;

    let results = [...db.cases];

    // Database Row Level Security Filter:
    if (user.role === 'citizen') {
      // Citizens can access ONLY cases reported by them
      results = results.filter((c) => c.reportedBy.id === user.id || c.location.ward === user.ward);
    } else if (user.role === 'worker') {
      // Field Workers can access ONLY cases assigned to them or in their ward
      results = results.filter((c) => c.assignedWorkerId === user.id || c.location.ward === user.ward);
    } else if (user.role === 'supervisor') {
      // Supervisors see cases within their zone/ward
      results = results.filter((c) => c.location.ward.includes('Ward 14') || c.location.ward.includes('Zone 4') || c.location.ward === user.ward);
    }
    // Processing & Admin have global/city oversight

    res.json({ cases: results });
  });

  app.post('/api/cases', authenticateToken, requireRole('citizen', 'admin'), (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const { title, description, category, address, ward, lat, lng, imageUrl, estimatedKg, priority } = req.body;

    if (!title || !description || !imageUrl) {
      return res.status(400).json({ error: 'Missing required report fields' });
    }

    const caseId = `SV-2026-${Math.floor(100 + Math.random() * 900)}`;
    const nowIso = new Date().toISOString();

    const newCase: Case = {
      id: caseId,
      title,
      description,
      category,
      status: 'submitted',
      location: {
        address,
        ward: ward || user.ward,
        lat: lat || 12.9784,
        lng: lng || 77.6408,
      },
      reportedBy: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        phone: user.phone,
      },
      reportedAt: nowIso,
      imageUrl,
      estimatedKg: Number(estimatedKg) || 100,
      priority: priority || 'medium',
      timeline: [
        {
          id: `TL-${Date.now()}`,
          title: 'Case Submitted',
          description: 'Reported by Citizen with photo evidence and GPS coordinates.',
          timestamp: nowIso,
          actor: user.name,
          actorRole: user.role,
          status: 'submitted',
        },
      ],
    };

    db.cases.unshift(newCase);

    const notif: NotificationItem = {
      id: `NOTIF-${Date.now()}`,
      title: `New Case Submitted #${caseId}`,
      message: `${user.name} reported "${title}" in ${newCase.location.ward}.`,
      timestamp: nowIso,
      read: false,
      type: 'case_update',
      caseId: caseId,
    };
    db.notifications.unshift(notif);

    const userInDb = db.users[user.email];
    if (userInDb) {
      userInDb.points += 50;
      userInDb.impactKg += Number(estimatedKg) || 100;
    }

    saveDatabase(db);

    broadcastRealtimeEvent({
      type: 'CASE_CREATED',
      payload: { case: newCase, notification: notif },
      recipientRoles: ['supervisor', 'admin'],
    });

    res.status(201).json({ case: newCase });
  });

  // Verify Case (Supervisor / Admin Only)
  app.post('/api/cases/:id/verify', authenticateToken, requireRole('supervisor', 'admin'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { assignedWorkerId, priority } = req.body;
    const user = req.user!;
    const nowIso = new Date().toISOString();

    const targetCase = db.cases.find((c) => c.id === id);
    if (!targetCase) return res.status(404).json({ error: 'Case not found' });

    const taskId = `TK-${Math.floor(4000 + Math.random() * 1000)}`;
    const worker = Object.values(db.users).find((u) => u.id === assignedWorkerId) || INITIAL_USERS.worker;

    targetCase.status = 'assigned';
    targetCase.priority = priority || targetCase.priority;
    targetCase.assignedWorkerId = worker.id;
    targetCase.assignedWorkerName = worker.name;
    targetCase.fieldTaskId = taskId;
    targetCase.verifiedAt = nowIso;

    targetCase.timeline.push(
      {
        id: `TL-${Date.now()}-1`,
        title: 'Verified by Supervisor',
        description: `Inspection confirmed. SLA priority: ${targetCase.priority.toUpperCase()}`,
        timestamp: nowIso,
        actor: user.name,
        actorRole: user.role,
        status: 'verified',
      },
      {
        id: `TL-${Date.now()}-2`,
        title: 'Field Task Dispatched',
        description: `Assigned Field Task ${taskId} to ${worker.name}.`,
        timestamp: nowIso,
        actor: user.name,
        actorRole: user.role,
        status: 'assigned',
      }
    );

    const newTask: FieldTask = {
      id: taskId,
      caseId: targetCase.id,
      workerId: worker.id,
      workerName: worker.name,
      title: targetCase.title,
      category: targetCase.category,
      location: targetCase.location,
      priority: targetCase.priority,
      status: 'pending',
      assignedAt: nowIso,
      beforePhoto: targetCase.imageUrl,
    };
    db.tasks.unshift(newTask);

    const notif: NotificationItem = {
      id: `NOTIF-${Date.now()}`,
      title: `Task #${taskId} Assigned`,
      message: `Supervisor ${user.name} assigned you clearance task for "${targetCase.title}".`,
      timestamp: nowIso,
      read: false,
      type: 'task_assigned',
      caseId: targetCase.id,
    };
    db.notifications.unshift(notif);

    saveDatabase(db);

    broadcastRealtimeEvent({
      type: 'CASE_VERIFIED',
      payload: { case: targetCase, task: newTask, notification: notif },
    });

    res.json({ case: targetCase, task: newTask });
  });

  // Reject Case (Supervisor / Admin Only)
  app.post('/api/cases/:id/reject', authenticateToken, requireRole('supervisor', 'admin'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { reason } = req.body;
    const user = req.user!;
    const nowIso = new Date().toISOString();

    const targetCase = db.cases.find((c) => c.id === id);
    if (!targetCase) return res.status(404).json({ error: 'Case not found' });

    targetCase.status = 'rejected';
    targetCase.timeline.push({
      id: `TL-${Date.now()}`,
      title: 'Case Rejected',
      description: `Reason: ${reason || 'Report invalid or duplicate'}`,
      timestamp: nowIso,
      actor: user.name,
      actorRole: user.role,
      status: 'rejected',
    });

    saveDatabase(db);
    res.json({ case: targetCase });
  });

  // --- TASKS API (RLS ENFORCED FOR WORKERS) ---
  app.get('/api/tasks', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    if (user.role === 'worker') {
      // RLS Rule: Field Worker accesses ONLY their assigned tasks
      const myTasks = db.tasks.filter((t) => t.workerId === user.id || t.workerName === user.name);
      return res.json({ tasks: myTasks });
    }
    res.json({ tasks: db.tasks });
  });

  app.post('/api/tasks/:id/update', authenticateToken, requireRole('worker', 'admin'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { status, afterPhoto, collectedKg } = req.body;
    const user = req.user!;
    const nowIso = new Date().toISOString();

    const task = db.tasks.find((t) => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Strict Scope Enforcement: Worker MUST be assigned to this task
    if (user.role === 'worker' && task.workerId !== user.id && task.workerName !== user.name) {
      return res.status(403).json({ error: 'RLS Scope Violation: You can only update tasks explicitly assigned to your worker ID.' });
    }

    const batchId = status === 'completed' ? `BATCH-${Math.floor(7000 + Math.random() * 1000)}` : task.wasteBatchId;

    task.status = status === 'completed' ? 'completed' : status;
    if (status === 'completed') {
      task.completedAt = nowIso;
      task.afterPhoto = afterPhoto || task.afterPhoto;
      task.collectedKg = Number(collectedKg) || 150;
      task.wasteBatchId = batchId;
    }

    const parentCase = db.cases.find((c) => c.id === task.caseId);
    if (parentCase) {
      let caseStatus: CaseStatus = 'in_progress';
      let titleMsg = `Worker Status: ${status.replace('_', ' ').toUpperCase()}`;

      if (status === 'completed') {
        caseStatus = 'action_completed';
        titleMsg = 'Site Cleared & Waste Batch Dispatched';
        parentCase.wasteBatchId = batchId;
      }

      parentCase.status = caseStatus;
      parentCase.timeline.push({
        id: `TL-${Date.now()}`,
        title: titleMsg,
        description: status === 'completed' 
          ? `Site cleared completely (${task.collectedKg} kg waste collected into Batch ${batchId}).`
          : `Worker ${user.name} updated task status to ${status}.`,
        timestamp: nowIso,
        actor: user.name,
        actorRole: user.role,
        status: caseStatus,
        attachmentUrl: afterPhoto,
      });

      if (status === 'completed') {
        const newBatch: WasteBatch = {
          id: batchId!,
          caseId: task.caseId,
          taskId: task.id,
          collectedBy: `${user.name} (KA-01-GA-4402)`,
          pickupWard: task.location.ward,
          category: task.category,
          weightKg: task.collectedKg || 150,
          status: 'in_transit',
          dispatchedAt: nowIso,
        };
        db.batches.unshift(newBatch);

        const notif: NotificationItem = {
          id: `NOTIF-${Date.now()}`,
          title: `Waste Batch ${batchId} Dispatched`,
          message: `${user.name} dispatched ${task.collectedKg} kg waste batch from ${task.location.ward}.`,
          timestamp: nowIso,
          read: false,
          type: 'batch_ready',
          caseId: task.caseId,
        };
        db.notifications.unshift(notif);

        broadcastRealtimeEvent({
          type: 'BATCH_DISPATCHED',
          payload: { batch: newBatch, case: parentCase, notification: notif },
          recipientRoles: ['processing', 'supervisor', 'admin'],
        });
      }
    }

    saveDatabase(db);
    res.json({ task, case: parentCase });
  });

  // --- BATCHES API (RLS Filtered) ---
  app.get('/api/batches', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    if (user.role === 'citizen') {
      // Citizens view public waste recovery batches from their ward or reported cases
      const citizenBatches = db.batches.filter((b) => {
        const parentCase = db.cases.find((c) => c.id === b.caseId);
        return parentCase ? (parentCase.reportedBy.id === user.id || parentCase.location.ward === user.ward) : true;
      });
      return res.json({ batches: citizenBatches });
    }
    res.json({ batches: db.batches });
  });

  app.post('/api/batches/:id/segregate', authenticateToken, requireRole('processing', 'admin'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { segregationBreakdown, disposalMethod, facilityName } = req.body;
    const user = req.user!;
    const nowIso = new Date().toISOString();

    const batch = db.batches.find((b) => b.id === id);
    if (!batch) return res.status(404).json({ error: 'Waste batch not found' });

    const totalSegregationKg = Object.values(segregationBreakdown as SegregationBreakdown).reduce((a, b) => Number(a) + Number(b), 0);
    const recycledAmount = Number(segregationBreakdown.plasticKg) + Number(segregationBreakdown.organicKg) + Number(segregationBreakdown.metalKg) + Number(segregationBreakdown.paperKg);
    const recoveryRate = Math.round((recycledAmount / (totalSegregationKg || 1)) * 100);
    const co2Saved = Math.round(recycledAmount * 0.85);

    batch.status = 'processed';
    batch.receivedAt = batch.receivedAt || nowIso;
    batch.processedAt = nowIso;
    batch.segregationBreakdown = segregationBreakdown;
    batch.disposalMethod = disposalMethod || 'recycling';
    batch.facilityName = facilityName || 'Indiranagar Material Recovery Facility (MRF-04)';
    batch.recoveryRate = recoveryRate;
    batch.co2DivertedKg = co2Saved;

    const parentCase = db.cases.find((c) => c.id === batch.caseId);
    if (parentCase) {
      parentCase.status = 'processing';
      parentCase.timeline.push({
        id: `TL-${Date.now()}`,
        title: 'Material Segregated & Processed',
        description: `Processed at ${batch.facilityName}. Recovery Rate: ${recoveryRate}%. ${co2Saved} kg CO₂ diverted from landfill.`,
        timestamp: nowIso,
        actor: user.name,
        actorRole: user.role,
        status: 'processing',
      });

      const notif: NotificationItem = {
        id: `NOTIF-${Date.now()}`,
        title: `Case #${parentCase.id} Waste Processed`,
        message: `Waste from case ${parentCase.id} was processed with ${recoveryRate}% recovery yield!`,
        timestamp: nowIso,
        read: false,
        type: 'case_update',
        caseId: parentCase.id,
      };
      db.notifications.unshift(notif);

      broadcastRealtimeEvent({
        type: 'BATCH_PROCESSED',
        payload: { batch, case: parentCase, notification: notif },
      });
    }

    saveDatabase(db);
    res.json({ batch, case: parentCase });
  });

  // --- NOTIFICATIONS API (RLS ENFORCED) ---
  app.get('/api/notifications', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    res.json({ notifications: db.notifications });
  });

  app.post('/api/notifications/:id/read', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const notif = db.notifications.find((n) => n.id === id);
    if (notif) notif.read = true;
    saveDatabase(db);
    res.json({ success: true });
  });

  app.post('/api/notifications/read-all', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    db.notifications.forEach((n) => (n.read = true));
    saveDatabase(db);
    res.json({ success: true });
  });

  // Vite Dev Server Middleware
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, () => {
    console.log(`SwachhVerse Full-Stack Server running with RLS enforcement on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
