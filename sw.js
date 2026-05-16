// Minimal service worker untuk satisfy PWA install criteria.
// Cache static shell (icons + HTML + manifest), iframe content lewat normal network.

const CACHE_NAME = 'finance-tracker-v1';
const STATIC_FILES = [
  './',
  'index.html',
  'manifest.json',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png'
];

// Install: cache static shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_FILES))
      .catch(() => {})
  );
  self.skipWaiting();
});

// Activate: hapus cache lama kalau ada
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Fetch: hanya intercept request ke origin sendiri (Vercel/GitHub Pages).
// Apps Script iframe lewat normal fetch, gak dicache.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
      .catch(() => fetch(event.request))
  );
});
