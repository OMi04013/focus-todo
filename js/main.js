/**
 * main.js — app entry point.
 * Boots the state, wires up navigation, registers the service worker.
 */

import * as State from './state.js';
import { renderTaskList, attachTaskListHandlers } from './ui/TaskList.js';
import { initSheet, openSheet } from './ui/Sheet.js';
import { filterBySearch } from './logic/tasks.js';
import { mountRoadmap } from './ui/Roadmap.js';

// ─── Boot ────────────────────────────────────────────────────────────────────

State.init();
initSheet();

// ─── View state ──────────────────────────────────────────────────────────────

let _currentListId = 'today';
let _searchQuery   = '';

const NAV_ITEMS = [
  { id: 'today',       label: 'Today',    icon: '☀️' },
  { id: 'upcoming',    label: 'Upcoming', icon: '📅' },
  { id: 'inbox',       label: 'Inbox',    icon: '📥' },
  { id: 'done',        label: 'Done',     icon: '✓'  },
  { id: '__roadmap__', label: 'Roadmap',  icon: '🗺️' },
];

// ─── DOM references ──────────────────────────────────────────────────────────

const taskListEl    = document.getElementById('task-list');
const taskListWrap  = document.getElementById('task-list-wrap');
const roadmapViewEl = document.getElementById('roadmap-view');
const viewTitle     = document.getElementById('view-title');
const searchInput   = document.getElementById('search-input');
const searchWrap    = document.getElementById('search-wrap');
const fab           = document.getElementById('fab');
const navEl         = document.getElementById('nav');
const btnSearch     = document.getElementById('btn-search');

// ─── Render ──────────────────────────────────────────────────────────────────

function render(state) {
  const { tasks, lists, settings } = state;
  const isRoadmap = _currentListId === '__roadmap__';

  // Apply theme
  document.documentElement.dataset.theme = settings.theme ?? 'dark';

  // Show/hide task area vs roadmap view
  taskListWrap.style.display  = isRoadmap ? 'none'  : '';
  roadmapViewEl.style.display = isRoadmap ? 'flex'  : 'none';
  fab.style.display           = isRoadmap ? 'none'  : '';
  searchWrap.classList.remove('expanded');
  btnSearch.style.display     = isRoadmap ? 'none'  : '';

  if (isRoadmap) {
    viewTitle.textContent = 'Roadmap';
    mountRoadmap(roadmapViewEl);
    _updateNavActive();
    renderListsPanel(lists, tasks);
    return;
  }

  // Update nav badges
  const todayCount = tasks.filter(t => !t.done && t.due &&
    new Date(t.due) <= endOfDay(new Date())).length;
  document.getElementById('badge-today').textContent = todayCount || '';

  // Render task list (or search results)
  let viewTasks = tasks;
  if (_searchQuery) viewTasks = filterBySearch(tasks, _searchQuery);
  renderTaskList(taskListEl, _searchQuery ? '__search__' : _currentListId, viewTasks, lists);

  // Render custom lists in sidebar
  renderListsPanel(lists, tasks);

  _updateNavActive();

  // Update view title
  if (_searchQuery) {
    viewTitle.textContent = `Search: "${_searchQuery}"`;
  } else {
    const navItem = NAV_ITEMS.find(n => n.id === _currentListId);
    if (navItem) {
      viewTitle.textContent = navItem.label;
    } else {
      const list = lists.find(l => l.id === _currentListId);
      viewTitle.textContent = list?.name ?? 'Tasks';
    }
  }
}

function _updateNavActive() {
  document.querySelectorAll('.nav-item, .sidebar-nav-btn').forEach(el => {
    el.classList.toggle('active', el.dataset.listId === _currentListId);
  });
}

function endOfDay(d) { const x = new Date(d); x.setHours(23,59,59,999); return x; }

// ─── Lists panel ─────────────────────────────────────────────────────────────

function renderListsPanel(lists, tasks) {
  const container = document.getElementById('custom-lists');
  const counts = {};
  tasks.forEach(t => { if (!t.done) counts[t.listId] = (counts[t.listId] ?? 0) + 1; });

  container.innerHTML = lists.filter(l => l.id !== 'inbox').map(l => `
    <li>
      <button class="list-nav-btn ${_currentListId === l.id ? 'active' : ''}"
              data-list-id="${l.id}">
        <span class="list-dot-sm" style="background:${l.color}"></span>
        <span class="list-nav-name">${l.name}</span>
        ${counts[l.id] ? `<span class="list-count">${counts[l.id]}</span>` : ''}
      </button>
    </li>`).join('');

  // Wire clicks
  container.querySelectorAll('[data-list-id]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.listId));
  });
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function navigate(listId) {
  _currentListId = listId;
  _searchQuery   = '';
  searchInput.value = '';
  searchWrap.classList.remove('expanded');
  render(State.getState());
  closeSidebar();
}

// ─── Sidebar (lists / settings) ──────────────────────────────────────────────

const sidebar    = document.getElementById('sidebar');
const sidebarBack = document.getElementById('sidebar-backdrop');

function openSidebar(panel) {
  sidebar.classList.add('open');
  sidebarBack.classList.add('visible');
  document.getElementById('lists-panel').style.display    = panel === 'lists'    ? '' : 'none';
  document.getElementById('settings-panel').style.display = panel === 'settings' ? '' : 'none';
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarBack.classList.remove('visible');
}

sidebarBack.addEventListener('click', closeSidebar);
document.getElementById('btn-open-lists').addEventListener('click', () => openSidebar('lists'));
document.getElementById('btn-settings').addEventListener('click', () => openSidebar('settings'));

// ─── Event wiring ─────────────────────────────────────────────────────────────

// FAB — open blank sheet (hidden on roadmap view)
fab.addEventListener('click', () => openSheet(null, State.getState));

// Bottom nav
navEl.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => navigate(item.dataset.listId));
});

// Sidebar nav buttons (built-in views)
document.querySelectorAll('.sidebar-nav-btn[data-list-id]').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.listId));
});

// Search
document.getElementById('btn-search').addEventListener('click', () => {
  searchWrap.classList.toggle('expanded');
  if (searchWrap.classList.contains('expanded')) searchInput.focus();
});

searchInput.addEventListener('input', () => {
  _searchQuery = searchInput.value;
  render(State.getState());
});

// Add custom list
document.getElementById('btn-add-list').addEventListener('click', () => {
  const name = prompt('List name:');
  if (!name?.trim()) return;
  const color = prompt('Color (hex, e.g. #ef4444):', '#ef4444') ?? '#ef4444';
  State.addList({ name: name.trim(), color });
});

// Settings — theme
document.getElementById('theme-select').addEventListener('change', e => {
  State.updateSettings({ theme: e.target.value });
});

// Settings — export
document.getElementById('btn-export').addEventListener('click', () => {
  const data = State.exportBackup();
  const a = document.createElement('a');
  a.href = `data:application/json,${encodeURIComponent(data)}`;
  a.download = `todo-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
});

// Settings — import
document.getElementById('btn-import').addEventListener('click', () => {
  document.getElementById('import-file').click();
});
document.getElementById('import-file').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      State.importBackup(ev.target.result);
      alert('Backup restored!');
    } catch {
      alert('Invalid backup file.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// Task list interactions
attachTaskListHandlers(taskListEl, State.getState);

// ─── Subscribe & first render ────────────────────────────────────────────────

State.subscribe(render);
render(State.getState());

// ─── Service Worker ──────────────────────────────────────────────────────────

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
