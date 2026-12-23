/* Zapisuje całą grę na urządzeniu. Listę plików i wersję wpisuje build-web.js. */
const VERSION = '/*VERSION*/', FILES = [/*FILES*/], CACHE = 'tabliczka-' + VERSION;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  /* Małymi porcjami, żeby słabsze Wi-Fi nie zgubiło pliku. */
  for (let i = 0; i < FILES.length; i += 8) await c.addAll(FILES.slice(i, i + 8).map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('tabliczka-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), r = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    if (!r) return fetch(e.request);
    /* Odtwarzacz dźwięku prosi o fragment pliku. */
    const m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || '');
    if (!m) return r;
    const b = await r.arrayBuffer(), a = +m[1], z = Math.min(m[2] ? +m[2] : b.byteLength - 1, b.byteLength - 1);
    if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
    return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' } });
  })());
});
