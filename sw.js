// Offline cache. Bump VERSION whenever index.html changes so phones pick up the update.
const VERSION = 'sudoku-v4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first, bypassing the browser's HTTP cache (so updates arrive as soon as you're online);
// fall back to the saved copy offline. Query strings (?p=… share links) map to the same page.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r.ok) { const copy = r.clone(); const key = isPage ? './index.html' : req; caches.open(VERSION).then(c => c.put(key, copy)); }
    return r;
  }).catch(() => caches.match(isPage ? './index.html' : req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
