// Keeps the player itself for opening without a network, with the library from this browser's storage. Only files of
// this site; never audio, feeds, searches or /api.
/* global __FILES__, __BUILD__ */
const CACHE = 'akroasi-' + __BUILD__

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(__FILES__)).then(() => self.skipWaiting())) })
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => n.startsWith('akroasi-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  // Pages: the network first, so share links get their previews; the kept player when there is no network.
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match(__FILES__.includes(url.pathname) ? url.pathname : '/').then((r) => r || caches.match('/')))); return }
  if (url.pathname.startsWith('/assets/')) e.respondWith(caches.match(e.request).then((kept) => kept || fetch(e.request)))
  else if (__FILES__.includes(url.pathname)) e.respondWith(fetch(e.request).catch(() => caches.match(e.request)))
})
