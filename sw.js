/**
 * sw.js — Service Worker for offline caching (Cache-first strategy).
 * Bump CACHE_NAME whenever you deploy a new version.
 */

const CACHE_NAME = 'focus-v1';
const PRECACHE = [
  './',
  './index.html',
  './css/theme.css',
  './css/components.css',
  './css/roadmap.css',
  './js/main.js',
  './js/state.js',
  './js/storage.js',
  './js/vendor/nanoid.js',
  './js/logic/tasks.js',
  './js/logic/dates.js',
  './js/logic/roadmap.js',
  './js/ui/TaskList.js',
  './js/ui/Sheet.js',
  './js/ui/Roadmap.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
];

// ─── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

// ─── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ─── Fetch (Cache-first, then network) ───────────────────────────────────────
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
