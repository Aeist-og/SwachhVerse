-- SwachhVerse Production Database Schema & Row Level Security (RLS) Policies
-- Enables strict Role-Based Access Control (RBAC) at the database layer

-- Enable required extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  uid TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('citizen', 'worker', 'supervisor', 'processing', 'admin')),
  avatar_url TEXT,
  ward TEXT NOT NULL DEFAULT 'Ward 14 - Indiranagar',
  points INTEGER DEFAULT 0,
  badge TEXT DEFAULT 'Civic Member',
  deactivated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY profiles_select_policy ON profiles
  FOR SELECT
  USING (
    auth.uid() = uid OR
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  );

CREATE POLICY profiles_update_policy ON profiles
  FOR UPDATE
  USING (auth.uid() = uid)
  WITH CHECK (
    auth.uid() = uid AND
    role = (SELECT role FROM profiles WHERE uid = auth.uid()) -- Prevent self-role modification
  );

-- 2. CASES TABLE
CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY,
  citizen_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('dry', 'wet', 'e_waste', 'hazardous', 'construction', 'overflow_bin')),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'verified', 'assigned', 'in_progress', 'action_completed', 'processing', 'resolved', 'reopened', 'rejected')),
  address TEXT NOT NULL,
  ward TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  image_url TEXT NOT NULL,
  estimated_kg INTEGER NOT NULL DEFAULT 100,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  assigned_worker_id UUID REFERENCES profiles(id),
  field_task_id TEXT,
  waste_batch_id TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE cases ENABLE ROW LEVEL SECURITY;

-- Cases RLS Policies
-- Citizens can select only their own cases or public ward aggregates
CREATE POLICY cases_citizen_select ON cases
  FOR SELECT
  USING (
    citizen_id = (SELECT id FROM profiles WHERE uid = auth.uid()) OR
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'processing', 'admin')
  );

-- Citizens can insert cases where citizen_id matches their own ID
CREATE POLICY cases_citizen_insert ON cases
  FOR INSERT
  WITH CHECK (
    citizen_id = (SELECT id FROM profiles WHERE uid = auth.uid())
  );

-- Only Supervisors and Admins can update case status & worker assignments
CREATE POLICY cases_supervisor_update ON cases
  FOR UPDATE
  USING (
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  );

-- 3. TASKS TABLE
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES profiles(id),
  supervisor_id UUID REFERENCES profiles(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_route', 'in_progress', 'completed')),
  assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ,
  before_photo TEXT,
  after_photo TEXT,
  collected_kg INTEGER,
  waste_batch_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Tasks RLS Policies
-- Workers can view tasks assigned to them; Supervisors & Admins view ward tasks
CREATE POLICY tasks_select_policy ON tasks
  FOR SELECT
  USING (
    worker_id = (SELECT id FROM profiles WHERE uid = auth.uid()) OR
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  );

-- Workers can update only their assigned tasks
CREATE POLICY tasks_worker_update ON tasks
  FOR UPDATE
  USING (
    worker_id = (SELECT id FROM profiles WHERE uid = auth.uid()) OR
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  )
  WITH CHECK (
    worker_id = (SELECT id FROM profiles WHERE uid = auth.uid()) OR
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  );

-- Supervisors and Admins can create tasks
CREATE POLICY tasks_supervisor_insert ON tasks
  FOR INSERT
  WITH CHECK (
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('supervisor', 'admin')
  );

-- 4. WASTE BATCHES TABLE
CREATE TABLE IF NOT EXISTS waste_batches (
  id TEXT PRIMARY KEY,
  case_id TEXT REFERENCES cases(id),
  task_id TEXT REFERENCES tasks(id),
  collected_by TEXT NOT NULL,
  pickup_ward TEXT NOT NULL,
  category TEXT NOT NULL,
  weight_kg INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_transit' CHECK (status IN ('in_transit', 'at_facility', 'segregated', 'processed')),
  dispatched_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  received_at TIMESTAMPTZ,
  processed_at TIMESTAMPTZ,
  facility_name TEXT,
  recovery_rate INTEGER,
  co2_diverted_kg INTEGER,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE waste_batches ENABLE ROW LEVEL SECURITY;

-- Waste Batches RLS Policies
-- Workers, Processing Operators, Supervisors, Admins can view batches
CREATE POLICY batches_select_policy ON waste_batches
  FOR SELECT
  USING (
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('worker', 'supervisor', 'processing', 'admin')
  );

-- Field Workers create waste batches upon completing clearance tasks
CREATE POLICY batches_worker_insert ON waste_batches
  FOR INSERT
  WITH CHECK (
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('worker', 'supervisor', 'admin')
  );

-- Processing Operators update batches during segregation & recovery
CREATE POLICY batches_operator_update ON waste_batches
  FOR UPDATE
  USING (
    (SELECT role FROM profiles WHERE uid = auth.uid()) IN ('processing', 'admin')
  );

-- 5. CASE EVENTS (AUDIT TRAIL)
CREATE TABLE IF NOT EXISTS case_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES profiles(id),
  actor_role TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL,
  attachment_url TEXT,
  timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE case_events ENABLE ROW LEVEL SECURITY;

-- Case Events are immutable audit trail logs
CREATE POLICY case_events_select ON case_events
  FOR SELECT USING (TRUE);

CREATE POLICY case_events_insert ON case_events
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Prevent deletion or modification of historical audit events
CREATE POLICY case_events_no_delete ON case_events FOR DELETE USING (FALSE);
CREATE POLICY case_events_no_update ON case_events FOR UPDATE USING (FALSE);

-- 6. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  case_id TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can access only their own notifications
CREATE POLICY notifications_select ON notifications
  FOR SELECT USING (user_id = (SELECT id FROM profiles WHERE uid = auth.uid()));

CREATE POLICY notifications_update ON notifications
  FOR UPDATE USING (user_id = (SELECT id FROM profiles WHERE uid = auth.uid()));
