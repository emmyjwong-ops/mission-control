import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/projects';
import { randomUUID } from 'node:crypto';

// GET /api/projects/tasks?status=in_progress&project_id=...
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const projectId = searchParams.get('project_id');

  let query = 'SELECT * FROM tasks WHERE 1=1';
  const params: any[] = [];
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (projectId) { query += ' AND project_id = ?'; params.push(projectId); }
  query += ' ORDER BY priority ASC, updated_at DESC';

  const tasks = db.prepare(query).all(...params);
  return NextResponse.json({ ok: true, tasks });
}

// POST /api/projects/tasks
// Agent-friendly: bara title är required
export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.title) {
    return NextResponse.json({
      ok: false,
      error: 'missing_title',
      hint: 'Required: { "title": "..." }. Optional: project_id, description, priority (1-5), tags, due_at, session_key, assigned_agent.'
    }, { status: 400 });
  }

  const id = body.id ?? `task_${randomUUID().slice(0, 8)}`;
  const now = Date.now();

  try {
    db.prepare(`
      INSERT INTO tasks (id, project_id, title, description, status, priority,
        assigned_agent, assigned_human, session_key, due_at,
        created_at, updated_at, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      body.project_id ?? null,
      body.title,
      body.description ?? null,
      body.status ?? 'inbox',
      body.priority ?? 3,
      body.assigned_agent ?? null,
      body.assigned_human ?? null,
      body.session_key ?? null,
      body.due_at ?? null,
      now, now,
      JSON.stringify(body.tags ?? [])
    );

    db.prepare(`
      INSERT INTO task_events (task_id, event_type, actor, details, ts)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, 'created', body.assigned_agent ?? body.assigned_human ?? 'system',
      JSON.stringify(body), now);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    return NextResponse.json({ ok: true, task });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
