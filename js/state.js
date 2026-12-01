/**
 * state.js — the single source of truth for the entire app.
 *
 * Rules:
 *  1. Only state.js imports storage.js.
 *  2. UI imports state.js and calls its functions.
 *  3. State never imports UI code.
 *
 * Usage:
 *   import * as State from './state.js';
 *   State.init();
 *   State.subscribe(render);
 */

import * as Storage from './storage.js';
import { createTask, createList, completeTask, uncompleteTask,
         updateTask, nextOccurrence } from './logic/tasks.js';
import { emptyProgress, PHASES } from './logic/roadmap.js';

// ─── Internal state (never export these directly) ───────────────────────────

let _tasks    = [];
let _lists    = [];
let _settings = {};
let _roadmapProgress = {};
let _history  = [];   // undo stack: each entry is { tasks, lists }
const MAX_HISTORY = 20;

// ─── Subscribers (pub/sub) ────────────────────────────────────────────────────

const _subs = new Set();

export function subscribe(fn)   { _subs.add(fn); }
export function unsubscribe(fn) { _subs.delete(fn); }

function _notify() {
  const snapshot = getState();
  _subs.forEach(fn => fn(snapshot));
}

// ─── Snapshot ─────────────────────────────────────────────────────────────────

export function getState() {
  return {
    tasks:           [..._tasks],
    lists:           [..._lists],
    settings:        { ..._settings },
    roadmapProgress: _roadmapProgress,
  };
}

// ─── Init ─────────────────────────────────────────────────────────────────────

export function init() {
  const { tasks, lists, settings, roadmapProgress } = Storage.loadAll();
  _tasks            = tasks;
  _settings         = settings;
  _roadmapProgress  = roadmapProgress ?? emptyProgress();

  // Seed default lists on first run
  if (lists.length === 0) {
    _lists = [createList({ id: 'inbox', name: 'Inbox', color: '#6366f1', order: 0 })];
    Storage.saveLists(_lists);
  } else {
    _lists = lists;
  }
}

// ─── Undo ─────────────────────────────────────────────────────────────────────

function _snapshot() {
  _history.push({ tasks: [..._tasks], lists: [..._lists] });
  if (_history.length > MAX_HISTORY) _history.shift();
}

export function undo() {
  if (_history.length === 0) return;
  const prev = _history.pop();
  _tasks = prev.tasks;
  _lists = prev.lists;
  Storage.saveTasks(_tasks);
  Storage.saveLists(_lists);
  _notify();
}

export function canUndo() { return _history.length > 0; }

// ─── Tasks ────────────────────────────────────────────────────────────────────

export function addTask(fields) {
  _snapshot();
  const task = createTask(fields);
  _tasks = [task, ..._tasks];
  Storage.saveTasks(_tasks);
  _notify();
  return task;
}

export function editTask(id, changes) {
  _snapshot();
  _tasks = _tasks.map(t => t.id === id ? updateTask(t, changes) : t);
  Storage.saveTasks(_tasks);
  _notify();
}

export function deleteTask(id) {
  _snapshot();
  _tasks = _tasks.filter(t => t.id !== id);
  Storage.saveTasks(_tasks);
  _notify();
}

export function toggleTask(id) {
  _snapshot();
  _tasks = _tasks.map(t => {
    if (t.id !== id) return t;
    if (t.done) return uncompleteTask(t);

    // Handle recurring tasks: complete the current one, spawn next
    const completed = completeTask(t);
    if (t.repeat) {
      const next = nextOccurrence(t);
      if (next) {
        _tasks = [..._tasks, next];   // will be replaced below by map return
        // We'll add `next` after the map finishes
        setTimeout(() => {
          _tasks = [..._tasks, next];
          Storage.saveTasks(_tasks);
          _notify();
        }, 0);
      }
    }
    return completed;
  });
  Storage.saveTasks(_tasks);
  _notify();
}

export function reorderTask(id, newListId) {
  editTask(id, { listId: newListId });
}

// ─── Lists ────────────────────────────────────────────────────────────────────

export function addList(fields) {
  _snapshot();
  const list = createList({ ...fields, order: _lists.length });
  _lists = [..._lists, list];
  Storage.saveLists(_lists);
  _notify();
  return list;
}

export function editList(id, changes) {
  _snapshot();
  _lists = _lists.map(l => l.id === id ? { ...l, ...changes } : l);
  Storage.saveLists(_lists);
  _notify();
}

export function deleteList(id) {
  _snapshot();
  // Move orphaned tasks to inbox
  _tasks = _tasks.map(t => t.listId === id ? { ...t, listId: 'inbox' } : t);
  _lists = _lists.filter(l => l.id !== id);
  Storage.saveTasks(_tasks);
  Storage.saveLists(_lists);
  _notify();
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export function updateSettings(changes) {
  _settings = { ..._settings, ...changes };
  Storage.saveSettings(_settings);
  _notify();
}

// ─── Roadmap ──────────────────────────────────────────────────────────────────

export function adjustRoadmapMastered(phaseId, topicId, delta) {
  const prog  = JSON.parse(JSON.stringify(_roadmapProgress));  // deep clone
  const entry = prog[phaseId]?.[topicId];
  if (!entry) return;
  // Cap at the topic's total problem count
  const phase = PHASES.find(p => p.id === phaseId);
  const topic = phase?.topics.find(t => t.id === topicId);
  const max   = topic?.total ?? 0;
  entry.mastered = Math.min(max, Math.max(0, entry.mastered + delta));
  _roadmapProgress = prog;
  Storage.saveRoadmapProgress(_roadmapProgress);
  _notify();
}

export function setRoadmapLevel(phaseId, topicId, level) {
  const prog  = JSON.parse(JSON.stringify(_roadmapProgress));
  const entry = prog[phaseId]?.[topicId];
  if (!entry) return;
  // Toggle: clicking the same level again clears it
  entry.level = entry.level === level ? level - 1 : level;
  _roadmapProgress = prog;
  Storage.saveRoadmapProgress(_roadmapProgress);
  _notify();
}

// ─── Backup ──────────────────────────────────────────────────────────────────

export function exportBackup() {
  return Storage.exportBackup();
}

export function importBackup(json) {
  _snapshot();
  const { tasks, lists, settings, roadmapProgress } = Storage.importBackup(json);
  _tasks           = tasks;
  _lists           = lists;
  _settings        = settings;
  _roadmapProgress = roadmapProgress ?? emptyProgress();
  _notify();
}
