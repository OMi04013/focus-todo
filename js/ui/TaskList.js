/**
 * ui/TaskList.js — renders a list of tasks and wires up their interactions.
 */

import * as State from '../state.js';
import { filterByList, sortTasks } from '../logic/tasks.js';
import { formatDate, isOverdue } from '../logic/dates.js';
import { openSheet } from './Sheet.js';

const PRIORITY_LABELS = ['', 'Low', 'Medium', 'High'];
const PRIORITY_CLASSES = ['', 'priority-low', 'priority-medium', 'priority-high'];

export function renderTaskList(container, listId, tasks, lists) {
  const filtered = sortTasks(filterByList(tasks, listId));
  const listMap  = new Map(lists.map(l => [l.id, l]));

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">✓</span>
        <p class="empty-title">All clear!</p>
        <p class="empty-sub">Tap <strong>+</strong> to add a task.</p>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(task => {
    const due      = task.due ? formatDate(task.due) : '';
    const overdue  = task.due && isOverdue(task.due) && !task.done;
    const list     = listMap.get(task.listId);
    const listDot  = list
      ? `<span class="list-dot" style="background:${list.color}"></span><span class="list-label">${list.name}</span>`
      : '';
    const priorityClass = PRIORITY_CLASSES[task.priority] ?? '';
    const priorityLabel = PRIORITY_LABELS[task.priority] ?? '';

    return `
    <li class="task-item ${task.done ? 'task-done' : ''} ${overdue ? 'task-overdue' : ''}"
        data-id="${task.id}" role="listitem">
      <button class="check-btn" data-action="toggle" data-id="${task.id}"
              aria-label="${task.done ? 'Mark incomplete' : 'Mark complete'}"
              aria-pressed="${task.done}">
        <span class="checkmark ${task.done ? 'checked' : ''}"></span>
      </button>
      <div class="task-body" data-action="open" data-id="${task.id}">
        <span class="task-title">${escHtml(task.title)}</span>
        <div class="task-meta">
          ${due ? `<span class="task-due ${overdue ? 'overdue' : ''}">${due}</span>` : ''}
          ${priorityLabel ? `<span class="task-priority ${priorityClass}">${priorityLabel}</span>` : ''}
          ${listId === 'today' || listId === 'upcoming' || listId === 'done' ? listDot : ''}
        </div>
        ${task.subtasks?.length ? `<div class="subtask-bar">
          <div class="subtask-progress" style="width:${subtaskPct(task)}%"></div>
        </div>` : ''}
      </div>
      <button class="delete-btn" data-action="delete" data-id="${task.id}"
              aria-label="Delete task">✕</button>
    </li>`;
  }).join('');
}

function subtaskPct(task) {
  if (!task.subtasks?.length) return 0;
  const done = task.subtasks.filter(s => s.done).length;
  return Math.round((done / task.subtasks.length) * 100);
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Wire up click delegation on a task-list container. */
export function attachTaskListHandlers(container, getState) {
  container.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === 'toggle') {
      State.toggleTask(id);
    } else if (action === 'delete') {
      State.deleteTask(id);
      showUndoToast('Task deleted.');
    } else if (action === 'open') {
      const { tasks } = getState();
      const task = tasks.find(t => t.id === id);
      if (task) openSheet(task, getState);
    }
  });
}

function showUndoToast(message) {
  let toast = document.getElementById('undo-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'undo-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `${message} <button id="undo-btn">Undo</button>`;
  toast.classList.add('toast-visible');

  document.getElementById('undo-btn').onclick = () => {
    State.undo();
    toast.classList.remove('toast-visible');
  };

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('toast-visible'), 4000);
}
