/**
 * ui/Sheet.js — bottom-sheet task editor.
 *
 * Opens as a slide-up panel with the full task details.
 * Calls State.addTask / State.editTask on save.
 */

import * as State from '../state.js';
import { isoToLocalInput, localInputToISO } from '../logic/dates.js';

let _sheetEl   = null;
let _backdropEl = null;
let _currentTask = null;   // null means "new task"

// ─── Bootstrap (call once) ───────────────────────────────────────────────────

export function initSheet() {
  _backdropEl = document.getElementById('sheet-backdrop');
  _sheetEl    = document.getElementById('task-sheet');

  _backdropEl.addEventListener('click', closeSheet);
  document.getElementById('sheet-close').addEventListener('click', closeSheet);
  document.getElementById('sheet-form').addEventListener('submit', _onSave);
  document.getElementById('sheet-delete').addEventListener('click', _onDelete);

  // Swipe-down to close
  let startY = 0;
  _sheetEl.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
  _sheetEl.addEventListener('touchend', e => {
    if (e.changedTouches[0].clientY - startY > 60) closeSheet();
  }, { passive: true });

  // Subtask add button
  document.getElementById('add-subtask-btn').addEventListener('click', _addSubtaskRow);
}

// ─── Open / Close ────────────────────────────────────────────────────────────

export function openSheet(task, getState) {
  _currentTask = task ?? null;
  const { lists } = getState();
  _populate(task, lists);
  _backdropEl.classList.add('visible');
  _sheetEl.classList.add('open');
  document.getElementById('sheet-title-input').focus();
}

export function closeSheet() {
  _backdropEl.classList.remove('visible');
  _sheetEl.classList.remove('open');
  _currentTask = null;
}

// ─── Populate ─────────────────────────────────────────────────────────────────

function _populate(task, lists) {
  document.getElementById('sheet-title-input').value  = task?.title  ?? '';
  document.getElementById('sheet-notes-input').value  = task?.notes  ?? '';
  document.getElementById('sheet-due-input').value    = isoToLocalInput(task?.due);
  document.getElementById('sheet-priority-input').value = task?.priority ?? 0;
  document.getElementById('sheet-tags-input').value   = (task?.tags ?? []).join(', ');

  // Recurrence
  document.getElementById('sheet-repeat-every').value = task?.repeat?.every ?? 1;
  document.getElementById('sheet-repeat-unit').value  = task?.repeat?.unit  ?? 'week';
  document.getElementById('sheet-repeat-wrap').style.display = task?.repeat ? 'flex' : 'none';
  document.getElementById('sheet-repeat-toggle').checked = !!task?.repeat;

  // List selector
  const sel = document.getElementById('sheet-list-input');
  sel.innerHTML = lists.map(l =>
    `<option value="${l.id}" ${task?.listId === l.id ? 'selected' : ''}>${l.name}</option>`
  ).join('');

  // Subtasks
  const st = document.getElementById('subtask-list');
  st.innerHTML = (task?.subtasks ?? []).map(s => _subtaskRow(s)).join('');

  // Delete button visibility
  document.getElementById('sheet-delete').style.display = task ? 'inline-flex' : 'none';

  // Sheet heading
  document.getElementById('sheet-heading').textContent = task ? 'Edit Task' : 'New Task';
}

function _subtaskRow(s) {
  return `<li class="subtask-row">
    <input type="checkbox" class="subtask-check" ${s.done ? 'checked' : ''}>
    <input type="text" class="subtask-input" value="${s.title}" placeholder="Subtask…">
    <button type="button" class="subtask-remove" aria-label="Remove">✕</button>
  </li>`;
}

function _addSubtaskRow() {
  const st = document.getElementById('subtask-list');
  const li = document.createElement('li');
  li.className = 'subtask-row';
  li.innerHTML = `<input type="checkbox" class="subtask-check">
    <input type="text" class="subtask-input" placeholder="Subtask…">
    <button type="button" class="subtask-remove" aria-label="Remove">✕</button>`;
  li.querySelector('.subtask-remove').addEventListener('click', () => li.remove());
  st.appendChild(li);
  li.querySelector('.subtask-input').focus();
}

// ─── Save ─────────────────────────────────────────────────────────────────────

function _onSave(e) {
  e.preventDefault();
  const title = document.getElementById('sheet-title-input').value.trim();
  if (!title) return;

  const repeat = _readRepeat();
  const subtasks = _readSubtasks();

  const fields = {
    title,
    notes:    document.getElementById('sheet-notes-input').value.trim(),
    due:      localInputToISO(document.getElementById('sheet-due-input').value),
    priority: Number(document.getElementById('sheet-priority-input').value),
    listId:   document.getElementById('sheet-list-input').value,
    tags:     document.getElementById('sheet-tags-input').value
                .split(',').map(t => t.trim()).filter(Boolean),
    repeat,
    subtasks,
  };

  if (_currentTask) {
    State.editTask(_currentTask.id, fields);
  } else {
    State.addTask(fields);
  }

  closeSheet();
}

function _readRepeat() {
  if (!document.getElementById('sheet-repeat-toggle').checked) return null;
  return {
    every: Number(document.getElementById('sheet-repeat-every').value) || 1,
    unit:  document.getElementById('sheet-repeat-unit').value,
  };
}

function _readSubtasks() {
  return [...document.querySelectorAll('#subtask-list .subtask-row')].map(row => ({
    id:    row.dataset.sid ?? Math.random().toString(36).slice(2),
    title: row.querySelector('.subtask-input').value.trim(),
    done:  row.querySelector('.subtask-check').checked,
  })).filter(s => s.title);
}

// ─── Delete ──────────────────────────────────────────────────────────────────

function _onDelete() {
  if (!_currentTask) return;
  State.deleteTask(_currentTask.id);
  closeSheet();
}

// Wire up repeat toggle
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sheet-repeat-toggle')?.addEventListener('change', e => {
    document.getElementById('sheet-repeat-wrap').style.display =
      e.target.checked ? 'flex' : 'none';
  });
});
