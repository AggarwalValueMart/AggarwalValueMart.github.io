/* Offline support: the app opens even without internet; data syncs when the net returns. */
const V = 'abr-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './config.js', './app-firebase.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './privacy.html'];
const CDN = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === self.location.origin;
  if (same && u.pathname.startsWith('/__/')) return;          // Firebase login pages
  if (!same && !CDN.includes(u.hostname)) return;             // database, AI, login servers: always live
  if (r.mode === 'navigate') {                                // the app page: fresh when online, cached when offline
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const c = res.clone(); caches.open(V).then(x => x.put('./index.html', c)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  if (same) {                                                // the app's own files: fresh when online, cached when offline
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {                 // libraries: cached copy first, refreshed in background
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
