/* Trip Checklist service worker: network first, cache as a fallback so it works fully offline.
   Registered as ./sw.js, so its scope is /trip-checklist/ only. */
const CACHE = 'trip-checklist-v5';
const SHELL = ['./', './index.html', './i18n.js', './core.js', './app.js', './manifest.webmanifest',
  './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
// The shared sync module on the hub (best effort: if it can't be fetched, the app still installs and works without sync).
const SYNC = ['/sync/v1/tuna-sync.js', '/sync/v1/config.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => Promise.all(SYNC.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('trip-checklist-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Only this app's folder and the shared sync module (not its sign-in callback page); anything else goes straight to the network.
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname) && !(url.pathname.startsWith('/sync/v1/') && !url.pathname.endsWith('.html'))) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
