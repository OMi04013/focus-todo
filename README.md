# Focus — Personal Task Manager

A fast, offline-first to-do app built with vanilla HTML/CSS/JS.
GitHub Actions builds the Android APK automatically via Capacitor.

---

## Quick start (browser)

```bash
# install a tiny local server
npm install

# serve at http://localhost:3000
npm run dev
```

No build step. Open `index.html` with Live Server in VS Code, or just run `npm run dev`.

---

## Project structure

```
todo-app/
├─ index.html              # app shell
├─ manifest.json           # PWA manifest
├─ sw.js                   # service worker (offline cache)
├─ capacitor.config.json   # Capacitor native config
├─ package.json
│
├─ css/
│  ├─ theme.css            # design tokens, reset, dark/light theme
│  └─ components.css       # every component style
│
├─ js/
│  ├─ main.js              # entry point, navigation, event wiring
│  ├─ state.js             # single source of truth + pub/sub
│  ├─ storage.js           # localStorage (schema-versioned)
│  ├─ vendor/nanoid.js     # tiny ID generator (no npm)
│  │
│  ├─ logic/
│  │  ├─ tasks.js          # pure functions: create, sort, filter, recurrence
│  │  └─ dates.js          # date formatting helpers
│  │
│  └─ ui/
│     ├─ TaskList.js       # renders task items + click delegation
│     └─ Sheet.js          # bottom-sheet task editor
│
└─ tests/
   ├─ run.js               # test runner
   └─ tasks.test.js        # unit tests for logic/ (no browser needed)
```

**Architecture rule:** UI → State → Storage. UI never touches Storage directly.

---

## Running tests

```bash
node --experimental-vm-modules tests/run.js
```

Tests cover: task creation, recurrence (weekly/monthly/yearly/leap day), sorting, filtering, and search.

---

## Building the Android APK

### Method 1 — GitHub Actions (recommended, no Android Studio needed)

1. Push this folder to a GitHub repository.
2. Go to **Actions → Build Android APK → Run workflow**.
3. Wait ~5 minutes. Download the APK from the **Artifacts** section.
4. On your phone: **Settings → Apps → Install unknown apps** → enable for your browser/file manager.
5. Open the APK file to install.

### Method 2 — Local (if you have Node + Android Studio)

```bash
npm install
npx cap add android      # first time only
npx cap sync android
npx cap open android     # opens Android Studio; build from there
```

---

## Data model

```js
Task = {
  id, title, notes, listId,
  tags: [],
  priority: 0–3,            // 0=none 1=low 2=medium 3=high
  due: 'ISO string | null',
  repeat: null | { every: 1, unit: 'day|week|month|year' },
  subtasks: [{ id, title, done }],
  done: false, doneAt: null,
  createdAt, updatedAt
}

List  = { id, name, color, order }
Settings = { theme, schemaVersion }
```

`schemaVersion` enables safe data migrations in future updates.

---

## Roadmap

| Phase | Features | Status |
|---|---|---|
| MVP | Tasks, lists, complete/delete, offline storage | ✅ Done |
| v1 | Due dates, priority, tags, search, sort, subtasks, recurring, undo, dark mode, backup | ✅ Done |
| v2 | Local notifications (Capacitor), home-screen widget, stats | 🔜 Weeks 10–11 |

---

## Connection to DSA practice

This app deliberately uses the data structures from your 147-problem list:

| Concept | Where used |
|---|---|
| **Hash map** | `buildTaskMap()` — O(1) task lookup by id |
| **Priority queue logic** | `sortTasks()` — overdue → priority → due date |
| **Interval overlap** | `filterByList('today')` — tasks due within today's window |
| **Pub/sub (Observer)** | `state.subscribe()` — UI reacts to state changes |
| **Immutable mutations** | Every state change returns new objects, never mutates |
