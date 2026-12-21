// Offline copy of the app. Bump VERSION whenever index.html changes.
const VERSION = 'sudoku-v5';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sudoku-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Saved copy first, so the app opens at once even on a weak signal, then refresh that copy
// in the background. Any page address (including ?p= share links) is the same page.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const fresh = fetch(req.mode === 'navigate' ? './index.html' : req.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) { const c = await caches.open(VERSION); await c.put(key, r.clone()); }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(VERSION).then(c => c.match(key, { ignoreSearch: true })).then(hit => hit || fresh));
});
