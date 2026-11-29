/* Wavy V2.00NM Service Worker
   - Network-First for HTML/CSS/JS/JSON (always serves latest app updates)
   - Cache-First for versioned MP3 audio (?v=38) -> Zero-Latency (< 3ms) voice triggers! */
const VERSION = 'wavy-v38';
const CACHE_NAME = 'wavy-cache-' + VERSION;
const CORE_ASSETS = [
  './',
  './index.html',
  './css/wavy.css?v=38',
  './js/state.js',
  './js/science.js',
  './js/art.js',
  './js/audio.js',
  './js/app.js?v=38',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Cache-First for MP3 audio (fixes 400-1800ms network stall on every voice phrase!)
  if (reqUrl.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-First for app code & JSON
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match('./index.html')))
  );
});
