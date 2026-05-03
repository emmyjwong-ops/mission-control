import { NextResponse } from 'next/server';
import { db } from '@/lib/db/projects';

export async function GET() {
  const projects = db.prepare(`
    SELECT * FROM projects WHERE status = 'active' ORDER BY name
  `).all();
  return NextResponse.json({ ok: true, projects });
}
