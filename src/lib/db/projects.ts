import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const DB_PATH = process.env.MC_PROJECT_DB ??
  `${process.env.HOME}/.openclaw/workspace/mission-control/data/projects.db`;

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    client_name TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'inbox',
    priority INTEGER NOT NULL DEFAULT 3,
    assigned_agent TEXT,
    assigned_human TEXT,
    session_key TEXT,
    due_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    tags TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);

  CREATE TABLE IF NOT EXISTS task_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    event_type TEXT NOT NULL,
    actor TEXT NOT NULL,
    details TEXT,
    ts INTEGER NOT NULL
  );
`);

// Seed initial projects (only if table is empty)
const projectCount = db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number };
if (projectCount.c === 0) {
  const now = Date.now();
  const insert = db.prepare(`
    INSERT INTO projects (id, name, description, status, client_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const initialProjects = [
    ['proj_active_automations', 'Active Automations', 'Pågående automationsprojekt som Kräftis driver', 'active', null, now, now],
    ['proj_idea_backlog', 'Idea Backlog', 'Idéer och projekt som inte startat än', 'active', null, now, now],
    ['proj_swedeninvestment', 'SwedenInvestment', 'Allt kopplat till SwedenInvestment-konsultverksamheten', 'active', 'SwedenInvestment', now, now],
    ['proj_freelance_work', 'Freelance Work', 'Klient- och uppdragsbaserat arbete', 'active', null, now, now],
    ['proj_personal', 'Personal', 'Privat livsadmin och sidoprojekt', 'active', null, now, now],
    ['proj_admin_finance', 'Admin & Finance', 'Bokföring, skatt, fakturor, avtal', 'active', null, now, now],
  ];
  for (const p of initialProjects) insert.run(...p);
}
