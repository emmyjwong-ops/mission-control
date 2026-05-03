'use client';

import { useEffect, useState, useCallback } from 'react';

type Project = {
  id: string;
  name: string;
  description: string;
};

type Task = {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: number;
  assigned_agent: string | null;
  assigned_human: string | null;
  session_key: string | null;
  due_at: number | null;
  created_at: number;
  updated_at: number;
  tags: string;
};

const COLUMNS = [
  { key: 'inbox', label: 'Inbox', color: 'bg-stone-400' },
  { key: 'assigned', label: 'Assigned', color: 'bg-sky-400' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-amber-400' },
  { key: 'review', label: 'Review', color: 'bg-purple-400' },
  { key: 'done', label: 'Done', color: 'bg-emerald-400' },
  { key: 'archived', label: 'Archived', color: 'bg-stone-300' },
];

const STATUS_FLOW: Record<string, string> = {
  inbox: 'assigned',
  assigned: 'in_progress',
  in_progress: 'review',
  review: 'done',
  done: 'archived',
  archived: 'archived',
};

const PRIORITY_LABELS: Record<number, string> = {
  1: '🔥 Critical',
  2: '⚡ High',
  3: '📌 Medium',
  4: '📋 Low',
  5: '💤 Lowest',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showNewTask, setShowNewTask] = useState(false);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState<string>('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedProject) params.set('project_id', selectedProject);
      const res = await fetch(`/api/projects/tasks?${params}`);
      const data = await res.json();
      if (data.ok) setTasks(data.tasks);
    } catch (e) {
      console.error('Failed to fetch tasks', e);
    }
  }, [selectedProject]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();
        if (data.ok) {
          setProjects(data.projects);
          if (data.projects.length > 0) {
            setSelectedProject(data.projects[0].id);
            setNewTaskProject(data.projects[0].id);
          }
        }
      } catch (e) {
        console.error('Failed to load projects', e);
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (projects.length > 0) fetchTasks();
  }, [selectedProject, projects, fetchTasks]);

  const createTask = async () => {
    if (!newTaskTitle.trim()) return;
    const payload: any = { title: newTaskTitle.trim() };
    if (newTaskProject) payload.project_id = newTaskProject;
    if (newTaskDesc.trim()) payload.description = newTaskDesc.trim();

    await fetch('/api/projects/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setShowNewTask(false);
    fetchTasks();
  };

  const advanceTask = async (task: Task) => {
    const nextStatus = STATUS_FLOW[task.status];
    if (!nextStatus || nextStatus === task.status) return;
    await fetch(`/api/projects/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, actor: 'kraftis' }),
    });
    fetchTasks();
  };

  const getColumnTasks = (column: string) =>
    tasks.filter((t) => t.status === column);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-stone-500">
        Laddar projekt...
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
          Projects & Tasks
        </h1>
        <div className="flex items-center gap-3">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={() => setShowNewTask(true)}
            className="rounded-lg bg-stone-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-800 dark:hover:bg-stone-200"
          >
            + Ny task
          </button>
        </div>
      </div>

      {/* New Task Modal */}
      {showNewTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="w-96 rounded-xl bg-white p-6 shadow-xl dark:bg-stone-800">
            <h2 className="mb-4 text-lg font-semibold text-stone-800 dark:text-stone-100">
              Ny task
            </h2>
            <input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Titel..."
              className="mb-3 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-400 dark:border-stone-600 dark:bg-stone-700 dark:text-stone-200"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && createTask()}
            />
            <select
              value={newTaskProject}
              onChange={(e) => setNewTaskProject(e.target.value)}
              className="mb-3 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 dark:border-stone-600 dark:bg-stone-700 dark:text-stone-200"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <textarea
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              placeholder="Beskrivning (valfritt)..."
              className="mb-4 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-400 dark:border-stone-600 dark:bg-stone-700 dark:text-stone-200"
              rows={3}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowNewTask(false)}
                className="rounded-lg px-4 py-1.5 text-sm text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700"
              >
                Avbryt
              </button>
              <button
                onClick={createTask}
                className="rounded-lg bg-stone-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-800 dark:hover:bg-stone-200"
              >
                Skapa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Panel */}
      {detailTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="w-[500px] rounded-xl bg-white p-6 shadow-xl dark:bg-stone-800">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-stone-800 dark:text-stone-100">
                  {detailTask.title}
                </h2>
                {detailTask.description && (
                  <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                    {detailTask.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => setDetailTask(null)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 text-sm text-stone-600 dark:text-stone-400">
              <p>Status: <span className="font-medium text-stone-800 dark:text-stone-200">{detailTask.status}</span></p>
              <p>Prioritet: <span className="font-medium text-stone-800 dark:text-stone-200">{PRIORITY_LABELS[detailTask.priority] || detailTask.priority}</span></p>
              {detailTask.project_id && (
                <p>Projekt: <span className="font-medium text-stone-800 dark:text-stone-200">
                  {projects.find(p => p.id === detailTask.project_id)?.name || detailTask.project_id}
                </span></p>
              )}
              {detailTask.assigned_agent && (
                <p>Agent: <span className="font-medium text-stone-800 dark:text-stone-200">{detailTask.assigned_agent}</span></p>
              )}
              {detailTask.due_at && (
                <p>Due: <span className="font-medium text-stone-800 dark:text-stone-200">
                  {new Date(detailTask.due_at).toLocaleDateString()}
                </span></p>
              )}
            </div>
            <button
              onClick={() => { setDetailTask(null); advanceTask(detailTask); }}
              className="mt-4 w-full rounded-lg bg-stone-800 py-2 text-sm font-medium text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-800 dark:hover:bg-stone-200"
            >
              Flytta till {STATUS_FLOW[detailTask.status] === detailTask.status ? 'samma status' : STATUS_FLOW[detailTask.status]}
            </button>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <div className="flex flex-1 gap-3 overflow-x-auto">
        {COLUMNS.map((col) => {
          const colTasks = getColumnTasks(col.key);
          return (
            <div
              key={col.key}
              className="flex min-w-[220px] flex-1 flex-col rounded-xl bg-stone-100 dark:bg-stone-900/50"
            >
              {/* Column header */}
              <div className="flex items-center gap-2 px-3 py-3">
                <div className={`h-2 w-2 rounded-full ${col.color}`} />
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {col.label}
                </span>
                <span className="ml-auto text-xs text-stone-400 dark:text-stone-500">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="flex-1 space-y-2 px-2 pb-3">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setDetailTask(task)}
                    className="cursor-pointer rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition-colors hover:border-stone-300 dark:border-stone-700 dark:bg-stone-800 dark:hover:border-stone-600"
                  >
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-tight text-stone-800 dark:text-stone-100">
                        {task.title}
                      </span>
                      {task.status !== 'archived' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            advanceTask(task);
                          }}
                          className="shrink-0 rounded p-0.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                          title={`Flytta till ${STATUS_FLOW[task.status]}`}
                        >
                          →
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-400 dark:text-stone-500">
                      {task.project_id && (
                        <span>
                          {projects.find(p => p.id === task.project_id)?.name || task.project_id}
                        </span>
                      )}
                      {task.assigned_agent && (
                        <span>🤖 {task.assigned_agent}</span>
                      )}
                    </div>
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <div className="flex items-center justify-center py-6 text-xs text-stone-400 dark:text-stone-500">
                    Inga tasks
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
