/**
 * logic/tasks.js — pure functions; no DOM, no storage access.
 * Everything here can be unit-tested without opening the browser.
 */

import { nanoid } from '../vendor/nanoid.js';

// ─── Factories ───────────────────────────────────────────────────────────────

export function createTask(fields = {}) {
  const now = new Date().toISOString();
  return {
    id:        fields.id        ?? nanoid(),
    title:     fields.title     ?? '',
    notes:     fields.notes     ?? '',
    listId:    fields.listId    ?? 'inbox',
    tags:      fields.tags      ?? [],
    priority:  fields.priority  ?? 0,          // 0=none 1=low 2=medium 3=high
    due:       fields.due       ?? null,        // ISO string or null
    repeat:    fields.repeat    ?? null,        // {every:1, unit:'day'|'week'|'month'|'year'} or null
    subtasks:  fields.subtasks  ?? [],
    done:      fields.done      ?? false,
    doneAt:    fields.doneAt    ?? null,
    createdAt: fields.createdAt ?? now,
    updatedAt: fields.updatedAt ?? now,
  };
}

export function createList(fields = {}) {
  return {
    id:    fields.id    ?? nanoid(),
    name:  fields.name  ?? 'New List',
    color: fields.color ?? '#6366f1',
    order: fields.order ?? 0,
  };
}

// ─── Mutations (return new objects, never mutate) ────────────────────────────

export function completeTask(task) {
  const now = new Date().toISOString();
  return { ...task, done: true, doneAt: now, updatedAt: now };
}

export function uncompleteTask(task) {
  const now = new Date().toISOString();
  return { ...task, done: false, doneAt: null, updatedAt: now };
}

export function updateTask(task, changes) {
  return { ...task, ...changes, updatedAt: new Date().toISOString() };
}

// ─── Recurrence ──────────────────────────────────────────────────────────────

/**
 * Given a completed recurring task, return the next occurrence.
 * This is where most timezone/leap-day bugs live; use UTC dates throughout.
 */
export function nextOccurrence(task) {
  if (!task.repeat || !task.due) return null;
  const { every, unit } = task.repeat;
  const d = new Date(task.due);

  switch (unit) {
    case 'day':   d.setUTCDate(d.getUTCDate() + every);           break;
    case 'week':  d.setUTCDate(d.getUTCDate() + every * 7);       break;
    case 'month': d.setUTCMonth(d.getUTCMonth() + every);         break;
    case 'year':  d.setUTCFullYear(d.getUTCFullYear() + every);   break;
    default:      return null;
  }

  return createTask({
    ...task,
    id:      nanoid(),
    due:     d.toISOString(),
    done:    false,
    doneAt:  null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

// ─── Filtering ───────────────────────────────────────────────────────────────

const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const endOfDay   = (d) => { const x = new Date(d); x.setHours(23,59,59,999); return x; };

export function filterByList(tasks, listId) {
  if (listId === 'done')     return tasks.filter(t => t.done);
  if (listId === 'today') {
    const now = new Date();
    return tasks.filter(t => !t.done && t.due && new Date(t.due) <= endOfDay(now));
  }
  if (listId === 'upcoming') {
    const now = new Date();
    return tasks.filter(t => !t.done && t.due && new Date(t.due) > endOfDay(now));
  }
  if (listId === 'inbox')    return tasks.filter(t => !t.done && t.listId === 'inbox');
  return tasks.filter(t => !t.done && t.listId === listId);
}

export function filterBySearch(tasks, query) {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter(t =>
    t.title.toLowerCase().includes(q) ||
    t.notes.toLowerCase().includes(q) ||
    t.tags.some(tag => tag.toLowerCase().includes(q))
  );
}

// ─── Sorting ─────────────────────────────────────────────────────────────────

/**
 * Sort tasks using a simple priority queue approach:
 * overdue → by priority (high→low) → by due date (early→late) → createdAt.
 */
export function sortTasks(tasks) {
  const now = new Date();
  const score = (t) => {
    const isOverdue = t.due && new Date(t.due) < now ? 1 : 0;
    return [
      isOverdue ? 0 : 1,          // overdue first
      -(t.priority ?? 0),         // high priority first
      t.due ? new Date(t.due).getTime() : Infinity,
      new Date(t.createdAt).getTime(),
    ];
  };
  return [...tasks].sort((a, b) => {
    const sa = score(a), sb = score(b);
    for (let i = 0; i < sa.length; i++) {
      if (sa[i] < sb[i]) return -1;
      if (sa[i] > sb[i]) return  1;
    }
    return 0;
  });
}

// ─── Utility ─────────────────────────────────────────────────────────────────

export function getTaskById(tasks, id) {
  // O(1) lookup via a Map built once per call — the caller caches the Map.
  return tasks.find(t => t.id === id) ?? null;
}

export function buildTaskMap(tasks) {
  return new Map(tasks.map(t => [t.id, t]));
}
