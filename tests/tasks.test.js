/**
 * tests/tasks.test.js — unit tests for logic/tasks.js
 *
 * Run with: node tests/run.js
 * No test framework required; uses Node's built-in assert.
 */

// Minimal assert shim (runs in Node without any deps)
import assert from 'node:assert/strict';

// ── We re-implement nanoid locally so we don't need ESM resolution issues ──
globalThis.crypto = { getRandomValues: (arr) => { arr.fill(1); return arr; } };

// Dynamic import path resolution (adjust if running from a different cwd)
const { createTask, createList, completeTask, uncompleteTask,
        updateTask, nextOccurrence, filterByList, filterBySearch,
        sortTasks } = await import('../js/logic/tasks.js');

let passed = 0, failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

// ─── createTask ───────────────────────────────────────────────────────────────
console.log('\n createTask');

test('has required fields', () => {
  const t = createTask({ title: 'Buy milk' });
  assert.equal(t.title, 'Buy milk');
  assert.equal(t.done, false);
  assert.equal(t.priority, 0);
  assert.deepEqual(t.tags, []);
  assert.deepEqual(t.subtasks, []);
  assert.equal(t.repeat, null);
});

test('respects provided fields', () => {
  const t = createTask({ title: 'X', priority: 3, listId: 'work' });
  assert.equal(t.priority, 3);
  assert.equal(t.listId, 'work');
});

// ─── completeTask / uncompleteTask ────────────────────────────────────────────
console.log('\n completeTask / uncompleteTask');

test('completeTask sets done and doneAt', () => {
  const t = createTask({ title: 'T' });
  const c = completeTask(t);
  assert.equal(c.done, true);
  assert.ok(c.doneAt);
  assert.notEqual(c, t);  // immutable
});

test('uncompleteTask clears done and doneAt', () => {
  const t = completeTask(createTask({ title: 'T' }));
  const u = uncompleteTask(t);
  assert.equal(u.done, false);
  assert.equal(u.doneAt, null);
});

// ─── nextOccurrence ───────────────────────────────────────────────────────────
console.log('\n nextOccurrence');

test('weekly recurrence advances 7 days', () => {
  const due = '2026-12-01T09:00:00.000Z';
  const t = createTask({ title: 'Weekly', due, repeat: { every: 1, unit: 'week' } });
  const next = nextOccurrence(t);
  assert.equal(new Date(next.due).toISOString(), '2026-12-08T09:00:00.000Z');
});

test('monthly recurrence on Jan 31 gives Feb 28 (not invalid date)', () => {
  const due = '2026-01-31T09:00:00.000Z';
  const t = createTask({ title: 'Monthly', due, repeat: { every: 1, unit: 'month' } });
  const next = nextOccurrence(t);
  const d = new Date(next.due);
  assert.ok(!isNaN(d.getTime()), 'Date must be valid');
  assert.equal(d.getUTCMonth(), 1);  // February = 1
});

test('yearly recurrence on leap day (Feb 29) advances to next Feb 28/29', () => {
  const due = '2024-02-29T12:00:00.000Z';  // 2024 is a leap year
  const t = createTask({ title: 'Leap', due, repeat: { every: 1, unit: 'year' } });
  const next = nextOccurrence(t);
  const d = new Date(next.due);
  assert.ok(!isNaN(d.getTime()));
  assert.equal(d.getUTCFullYear(), 2025);
});

test('returns null when task has no due date', () => {
  const t = createTask({ title: 'No due', repeat: { every: 1, unit: 'week' } });
  assert.equal(nextOccurrence(t), null);
});

test('returns null when task has no repeat', () => {
  const t = createTask({ title: 'No repeat', due: '2026-12-01T09:00:00.000Z' });
  assert.equal(nextOccurrence(t), null);
});

// ─── filterByList ─────────────────────────────────────────────────────────────
console.log('\n filterByList');

function makeTask(overrides) { return createTask({ title: 'T', ...overrides }); }

const now = new Date().toISOString();
const yesterday = new Date(Date.now() - 86400000).toISOString();
const tomorrow  = new Date(Date.now() + 86400000).toISOString();

const tasks = [
  makeTask({ listId: 'inbox',  due: null }),
  makeTask({ listId: 'work',   due: tomorrow }),
  makeTask({ listId: 'inbox',  due: yesterday }),
  makeTask({ listId: 'inbox',  done: true, doneAt: now }),
];

test('inbox: returns non-done inbox tasks', () => {
  const r = filterByList(tasks, 'inbox');
  assert.equal(r.length, 2);
  assert.ok(r.every(t => t.listId === 'inbox' && !t.done));
});

test('done: returns only done tasks', () => {
  const r = filterByList(tasks, 'done');
  assert.equal(r.length, 1);
  assert.ok(r[0].done);
});

test('upcoming: returns non-done future tasks', () => {
  const r = filterByList(tasks, 'upcoming');
  assert.equal(r.length, 1);
  assert.equal(r[0].listId, 'work');
});

test('today: returns non-done tasks due today or overdue', () => {
  const r = filterByList(tasks, 'today');
  assert.equal(r.length, 1);
  assert.equal(new Date(r[0].due).toISOString(), yesterday);
});

// ─── filterBySearch ───────────────────────────────────────────────────────────
console.log('\n filterBySearch');

const searchTasks = [
  makeTask({ title: 'Buy groceries', tags: ['errands'] }),
  makeTask({ title: 'Read a book',   notes: 'DSA' }),
  makeTask({ title: 'Gym session' }),
];

test('matches by title', () => {
  assert.equal(filterBySearch(searchTasks, 'book').length, 1);
});
test('matches by notes', () => {
  assert.equal(filterBySearch(searchTasks, 'DSA').length, 1);
});
test('matches by tag', () => {
  assert.equal(filterBySearch(searchTasks, 'errands').length, 1);
});
test('empty query returns all', () => {
  assert.equal(filterBySearch(searchTasks, '').length, 3);
});

// ─── sortTasks ────────────────────────────────────────────────────────────────
console.log('\n sortTasks');

test('overdue tasks come before future tasks', () => {
  const a = makeTask({ title: 'Future', due: tomorrow, priority: 3 });
  const b = makeTask({ title: 'Overdue', due: yesterday, priority: 0 });
  const sorted = sortTasks([a, b]);
  assert.equal(sorted[0].title, 'Overdue');
});

test('higher priority comes first among same-day tasks', () => {
  const a = makeTask({ title: 'Low',  due: tomorrow, priority: 1 });
  const b = makeTask({ title: 'High', due: tomorrow, priority: 3 });
  const sorted = sortTasks([a, b]);
  assert.equal(sorted[0].title, 'High');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log(`\n Tests: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
