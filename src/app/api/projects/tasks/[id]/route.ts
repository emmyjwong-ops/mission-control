import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/projects';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true, task });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const allowedFields = ['title', 'description', 'status', 'priority',
    'assigned_agent', 'assigned_human', 'session_key',
    'due_at', 'project_id', 'tags'];

  const updates: string[] = [];
  const values: any[] = [];
  for (const field of allowedFields) {
    if (field in body) {
      updates.push(`${field} = ?`);
      values.push(field === 'tags' ? JSON.stringify(body[field]) : body[field]);
    }
  }

  if (updates.length === 0) {
    return NextResponse.json({ ok: false, error: 'no_fields_to_update' }, { status: 400 });
  }

  updates.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  db.prepare(`
    INSERT INTO task_events (task_id, event_type, actor, details, ts)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, 'updated', body.actor ?? 'system', JSON.stringify(body), Date.now());

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  return NextResponse.json({ ok: true, task });
}
