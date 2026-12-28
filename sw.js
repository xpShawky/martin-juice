const V = 'mj-202612281857'; let old = false; const keep = /\.(webp|woff2|svg|png|jpg|pack)$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('mj-') && x !== V).map((x) => caches.delete(x))))));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|webm)$/.test(u.pathname)) return;
  const put = (a) => { if (a.ok && a.status === 200) { const c = a.clone(); e.waitUntil(caches.open(V).then((k) => k.put(r, c)).catch(() => {})); } return a; };
  if (r.mode === 'navigate') return e.respondWith(fetch(r, { cache: 'no-cache' }).then(async (a) => { if (a.ok) { const b = /mj-build" content="(\d+)/.exec(await a.clone().text())?.[1]; if (b && 'mj-' + b !== V) { old = true; await caches.delete(V); } } return put(a); }).catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || Response.error())));
  if (old) return e.respondWith(fetch(r, { cache: 'no-cache' }));
  if (keep.test(u.pathname)) e.respondWith(caches.open(V).then((k) => k.match(r)).then((h) => h || fetch(r).then(put)));
  else e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || Response.error())));
});
