// Keeper's Codex: keeps the timeline on the device so it opens without a connection.
const SHELL = 'codex-shell-c19a', ART = 'annals-scenes';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './data/register.json?v=c10a', './assets/fonts/alegreya-latin-700-normal.woff2', './assets/fonts/alegreya-latin-500-italic.woff2', './data/war.json?v=2', './assets/war/main.webp?v=2', './assets/war/main-sm.webp?v=2', './assets/war/left.webp?v=2', './assets/war/paper.webp?v=2', './assets/war/open.webp?v=2', './assets/fonts/old-standard-tt-latin-700-normal.woff2', './data/satellite.json?v=7', './assets/satellite/sea.webp?v=2', './assets/satellite/main-sm.webp?v=2', './assets/satellite/main.webp?v=2', './assets/satellite/peninsula.webp?v=2', './assets/satellite/north-sea.webp?v=1', './assets/satellite/sidon.webp?v=1', './assets/satellite/face.webp?v=1', './assets/mosaic/face.webp?v=1', './assets/papyrus/face.webp?v=1'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  // older copies of the app itself are cleared; illustrations already seen are kept
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('annals-shell-') || k.startsWith('codex-shell-')) && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/assets/scenes/') || /\/(satellite|mosaic|papyrus|war)\/tiles\//.test(u.pathname)) {
    // illustrations and the squares of the map: from the device once seen, otherwise from the web (and kept)
    e.respondWith(caches.open(ART).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  // everything else: newest copy when online, saved copy when offline
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
