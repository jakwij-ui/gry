/* Zapisuje całą grę na urządzeniu. Listę plików i wersję wpisuje build-web.js. */
const VERSION = '/*VERSION*/', FILES = {/*FILES*/}, CACHE = 'tabliczka-' + VERSION, LIST = 'lista-plikow';
const tell = async got => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ got }); };
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), names = Object.keys(FILES), old = [];
  for (const k of await caches.keys()) if (k.startsWith('tabliczka-') && k !== CACHE) { const o = await caches.open(k), l = await o.match(LIST); if (l) old.push([o, await l.json()]); }
  let done = 0;
  const one = async f => {
    if (!await c.match(f)) {
      /* Plik bez zmian bierzemy z poprzedniej wersji, a resztę pobieramy z trzema próbami. */
      let r; for (const [o, l] of old) if (!r && l[f] === FILES[f]) r = await o.match(f);
      for (let n = 0; !r; n++) {
        try { r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(r.status); }
        catch (x) { r = null; if (n === 2) throw x; await new Promise(z => setTimeout(z, 1500 * (n + 1))); }
      }
      await c.put(f, r);
    }
    tell(Math.round(100 * ++done / names.length));
  };
  /* Po trzy naraz, żeby zostało miejsce na głos lektora, gdy dziecko już gra. */
  const q = [...names]; await Promise.all([1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await c.put(LIST, new Response(JSON.stringify(FILES)));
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
