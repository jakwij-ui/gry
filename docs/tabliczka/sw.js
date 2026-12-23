/* Zapisuje całą grę na urządzeniu. Listę plików i wersję wpisuje build-web.js. */
const VERSION = 'f38349b21f', FILES = ["ikona-192.png","ikona-512.png","ikona-maska-512.png","./","manifest.webmanifest","v/again.mp3","v/bye.mp3","v/f1-1.mp3","v/f1-10.mp3","v/f1-2.mp3","v/f1-3.mp3","v/f1-4.mp3","v/f1-5.mp3","v/f1-6.mp3","v/f1-7.mp3","v/f1-8.mp3","v/f1-9.mp3","v/f10-10.mp3","v/f2-10.mp3","v/f2-2.mp3","v/f2-3.mp3","v/f2-4.mp3","v/f2-5.mp3","v/f2-6.mp3","v/f2-7.mp3","v/f2-8.mp3","v/f2-9.mp3","v/f3-10.mp3","v/f3-3.mp3","v/f3-4.mp3","v/f3-5.mp3","v/f3-6.mp3","v/f3-7.mp3","v/f3-8.mp3","v/f3-9.mp3","v/f4-10.mp3","v/f4-4.mp3","v/f4-5.mp3","v/f4-6.mp3","v/f4-7.mp3","v/f4-8.mp3","v/f4-9.mp3","v/f5-10.mp3","v/f5-5.mp3","v/f5-6.mp3","v/f5-7.mp3","v/f5-8.mp3","v/f5-9.mp3","v/f6-10.mp3","v/f6-6.mp3","v/f6-7.mp3","v/f6-8.mp3","v/f6-9.mp3","v/f7-10.mp3","v/f7-7.mp3","v/f7-8.mp3","v/f7-9.mp3","v/f8-10.mp3","v/f8-8.mp3","v/f8-9.mp3","v/f9-10.mp3","v/f9-9.mp3","v/game.mp3","v/hello.mp3","v/l0-0.mp3","v/l0-1.mp3","v/l0-2.mp3","v/l0-3.mp3","v/l0-4.mp3","v/l1-0.mp3","v/l1-1.mp3","v/l1-2.mp3","v/l1-3.mp3","v/l1-4.mp3","v/l2-0.mp3","v/l2-1.mp3","v/l2-2.mp3","v/l2-3.mp3","v/l2-4.mp3","v/l3-0.mp3","v/l3-1.mp3","v/l3-2.mp3","v/l3-3.mp3","v/l3-4.mp3","v/l4-0.mp3","v/l4-1.mp3","v/l4-2.mp3","v/l4-3.mp3","v/l5-0.mp3","v/l5-1.mp3","v/l5-2.mp3","v/l5-3.mp3","v/l6-0.mp3","v/l6-1.mp3","v/l6-2.mp3","v/l6-3.mp3","v/map.mp3","v/r0.mp3","v/r1.mp3","v/r2.mp3","v/type.mp3"], CACHE = 'tabliczka-' + VERSION;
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
