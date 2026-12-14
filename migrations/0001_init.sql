-- Cloudflare D1 Schema for PS DigiLabs Enterprise Showcase
-- Database: psdigilabs-demo-db (id: 66f81c18-9835-45af-9af2-8086e1cb649e)

CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  pass_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT NOT NULL,
  visitor_type TEXT NOT NULL,
  host_name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  gate TEXT NOT NULL,
  status TEXT NOT NULL,
  safety_cleared INTEGER NOT NULL DEFAULT 1,
  ppe_verified INTEGER NOT NULL DEFAULT 1,
  liveness_score INTEGER NOT NULL DEFAULT 98,
  photo_data TEXT,
  check_in_at TEXT NOT NULL,
  check_out_at TEXT
);

CREATE TABLE IF NOT EXISTS card_employees (
  id TEXT PRIMARY KEY,
  card_uid TEXT NOT NULL UNIQUE,
  employee_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  contractor_firm TEXT NOT NULL,
  department TEXT NOT NULL,
  assigned_gate TEXT NOT NULL,
  card_status TEXT NOT NULL,
  inside_premises INTEGER NOT NULL DEFAULT 0,
  last_gate TEXT,
  last_scan_at TEXT
);

CREATE TABLE IF NOT EXISTS gate_events (
  id TEXT PRIMARY KEY,
  subject_name TEXT NOT NULL,
  subject_type TEXT NOT NULL,
  gate TEXT NOT NULL,
  direction TEXT NOT NULL,
  method TEXT NOT NULL,
  operator_role TEXT NOT NULL,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS canteen_feedback (
  id TEXT PRIMARY KEY,
  ticket_no TEXT NOT NULL,
  canteen TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  auth_method TEXT NOT NULL,
  rating INTEGER NOT NULL,
  sentiment TEXT NOT NULL,
  category TEXT NOT NULL,
  comment TEXT NOT NULL,
  signature_data TEXT,
  photo_data TEXT,
  status TEXT NOT NULL,
  assigned_to TEXT NOT NULL,
  resolution_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
