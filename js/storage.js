/**
 * storage.js — save and load from localStorage.
 * UI never touches this directly; only state.js calls these functions.
 * schemaVersion lets us migrate data safely in the future.
 */

const SCHEMA_VERSION = 1;
const KEYS = {
  TASKS:    'todo_tasks',
  LISTS:    'todo_lists',
  SETTINGS: 'todo_settings',
  ROADMAP:  'todo_roadmap',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function _read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function _write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('[storage] write failed:', e);
  }
}

// ─── Migration ───────────────────────────────────────────────────────────────

function _migrate(settings) {
  const v = settings?.schemaVersion ?? 0;
  // Future migrations go here as else-if chains:
  // if (v < 2) { ... }
  if (v < SCHEMA_VERSION) {
    settings.schemaVersion = SCHEMA_VERSION;
    _write(KEYS.SETTINGS, settings);
  }
  return settings;
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function loadAll() {
  const settings        = _migrate(_read(KEYS.SETTINGS, { schemaVersion: SCHEMA_VERSION }));
  const tasks           = _read(KEYS.TASKS,   []);
  const lists           = _read(KEYS.LISTS,   []);
  const roadmapProgress = _read(KEYS.ROADMAP, null);
  return { tasks, lists, settings, roadmapProgress };
}

export function saveTasks(tasks)                   { _write(KEYS.TASKS,    tasks);           }
export function saveLists(lists)                   { _write(KEYS.LISTS,    lists);           }
export function saveSettings(settings)             { _write(KEYS.SETTINGS, settings);        }
export function saveRoadmapProgress(roadmapProgress) { _write(KEYS.ROADMAP, roadmapProgress); }

export function exportBackup() {
  return JSON.stringify({
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    tasks:          _read(KEYS.TASKS,    []),
    lists:          _read(KEYS.LISTS,    []),
    settings:       _read(KEYS.SETTINGS, {}),
    roadmapProgress: _read(KEYS.ROADMAP, null),
  }, null, 2);
}

export function importBackup(json) {
  const data = JSON.parse(json);
  if (!data.tasks || !data.lists) throw new Error('Invalid backup file.');
  _write(KEYS.TASKS,    data.tasks);
  _write(KEYS.LISTS,    data.lists);
  _write(KEYS.SETTINGS, data.settings ?? {});
  if (data.roadmapProgress) _write(KEYS.ROADMAP, data.roadmapProgress);
  return loadAll();
}
