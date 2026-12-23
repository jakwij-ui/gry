/* Zapisuje całą grę na urządzeniu. Listę plików i wersję wpisuje build-web.js. */
const VERSION = '0ff74b4596', FILES = {"ikona-192.png":'ae2330fe40',"ikona-512.png":'7a65012d69',"ikona-maska-512.png":'a1eb6583c1',"./":'c1f6d2808b',"manifest.webmanifest":'01860c6fc8',"v/again.mp3":'5c33662b4c',"v/bye.mp3":'fc59505500',"v/f1-1.mp3":'2dc72c16ed',"v/f1-10.mp3":'caeb10e8c2',"v/f1-2.mp3":'8af90fc882',"v/f1-3.mp3":'1819db655b',"v/f1-4.mp3":'37b482a3f7',"v/f1-5.mp3":'c18dc7cd06',"v/f1-6.mp3":'8a8def68a1',"v/f1-7.mp3":'8c1c06954b',"v/f1-8.mp3":'5875a1f9f7',"v/f1-9.mp3":'c8be3ad7c6',"v/f10-10.mp3":'f14d54fee7',"v/f2-10.mp3":'2c8e74dce6',"v/f2-2.mp3":'cc9d7315fa',"v/f2-3.mp3":'9d861529f2',"v/f2-4.mp3":'69d5fd817c',"v/f2-5.mp3":'4dca349eba',"v/f2-6.mp3":'dfb903d83a',"v/f2-7.mp3":'726538124d',"v/f2-8.mp3":'cbc6af90bd',"v/f2-9.mp3":'063606847a',"v/f3-10.mp3":'a14eaf3461',"v/f3-3.mp3":'d3f541e919',"v/f3-4.mp3":'338160c4f9',"v/f3-5.mp3":'d1ac2edf6f',"v/f3-6.mp3":'f69cd3ece2',"v/f3-7.mp3":'37151070aa',"v/f3-8.mp3":'7eac2a0458',"v/f3-9.mp3":'a54e41136a',"v/f4-10.mp3":'c344ea9bbd',"v/f4-4.mp3":'779f47cc3b',"v/f4-5.mp3":'7b0879b6ad',"v/f4-6.mp3":'7a90fcfed1',"v/f4-7.mp3":'b59651cc72',"v/f4-8.mp3":'4b6edacc99',"v/f4-9.mp3":'94fab3b3a1',"v/f5-10.mp3":'3ff3065f34',"v/f5-5.mp3":'fd4554c1b0',"v/f5-6.mp3":'f5fe9c846c',"v/f5-7.mp3":'e4f88c8a39',"v/f5-8.mp3":'8f7ec77577',"v/f5-9.mp3":'f455f1edf2',"v/f6-10.mp3":'9f3cd30c20',"v/f6-6.mp3":'97485f428c',"v/f6-7.mp3":'ba880f6db6',"v/f6-8.mp3":'0d392322fe',"v/f6-9.mp3":'10fd1d67b7',"v/f7-10.mp3":'4e792dba50',"v/f7-7.mp3":'90b81abe7d',"v/f7-8.mp3":'1a3437951c',"v/f7-9.mp3":'7fc56b8013',"v/f8-10.mp3":'dfb830ba63',"v/f8-8.mp3":'ea8e82e6d5',"v/f8-9.mp3":'1ee3ba3c06',"v/f9-10.mp3":'38f1f6b9af',"v/f9-9.mp3":'4dfa38c041',"v/game.mp3":'850f0cbfb2',"v/hello.mp3":'ca20707bc6',"v/l0-0.mp3":'03de1f6734',"v/l0-1.mp3":'74cd0bb658',"v/l0-2.mp3":'c107a87d79',"v/l0-3.mp3":'249cee5853',"v/l0-4.mp3":'aac3aa6073',"v/l1-0.mp3":'4a91776dea',"v/l1-1.mp3":'9416e28687',"v/l1-2.mp3":'1f0fac4c16',"v/l1-3.mp3":'9e010b054b',"v/l1-4.mp3":'3a4175808c',"v/l2-0.mp3":'9b2ec17e1f',"v/l2-1.mp3":'cdc0f4d045',"v/l2-2.mp3":'c2c993222e',"v/l2-3.mp3":'c9705c8d89',"v/l2-4.mp3":'8fdc7ad638',"v/l3-0.mp3":'df37e746d0',"v/l3-1.mp3":'7334b186fb',"v/l3-2.mp3":'64d33249c8',"v/l3-3.mp3":'5f9505344e',"v/l3-4.mp3":'457162982b',"v/l4-0.mp3":'922f134b1a',"v/l4-1.mp3":'3b8bc83ffa',"v/l4-2.mp3":'c1bf5953d9',"v/l4-3.mp3":'42be75f7da',"v/l5-0.mp3":'55b628f3a4',"v/l5-1.mp3":'d88ec4a6ef',"v/l5-2.mp3":'d02e8a8f4c',"v/l5-3.mp3":'cc92227c05',"v/l6-0.mp3":'c14dfc58d6',"v/l6-1.mp3":'6cc863faf8',"v/l6-2.mp3":'544414f315',"v/l6-3.mp3":'f7fa81e5ff',"v/map.mp3":'44259b5dbe',"v/r0.mp3":'94255cc0b6',"v/r1.mp3":'7a8d675a86',"v/r2.mp3":'077aad7ab4',"v/type.mp3":'6ce40bbcaf'}, CACHE = 'tabliczka-' + VERSION, LIST = 'lista-plikow';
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
