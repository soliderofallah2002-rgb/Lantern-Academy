// Enables multi-threaded recognition (cross-origin isolation) and keeps the app usable offline.
const CACHE = 'lantern-tilaawah-v172';   // the web app keeps everything it has opened, so it works offline
self.addEventListener('install', () => self.skipWaiting());
// the voice model's own cache (and downloaded recitations) stay when the app updates: no new downloads after each update
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('lantern-tilaawah-')) await caches.delete(k); await self.clients.claim(); })()));
function isolate(res) {
  if (!res || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy', 'credentialless');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
// Reciters' recordings (and their āyah timings), downloaded on request and kept on the device.
// The apps do this with their own file store; on the website this worker does the same job:
//   audio/<folder>/<file>?dl=<address>   download once (or again with &force=1), keep, and return it
//   audio/<folder>/<file>                the kept copy
//   audio-list/<folder>                  the kept file names, separated by commas
//   audio-del/<folder>                   delete everything kept for that reciter
const AUD = 'lantern-tilaawah-audio';   // not removed when the app updates
const audKey = (u) => new URL(u.pathname, location.origin).href;
async function grab(url) {
  try { const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (r.ok) return r; } catch (e) {}
  const r = await fetch(url, { mode: 'no-cors', credentials: 'omit' });   // sites without CORS: still playable
  return r.type === 'opaque' || r.ok ? r : null;
}
async function ranged(req, res) {   // iPhones only play sound that can be read in pieces
  const rg = req.headers.get('range');
  if (!rg || res.type === 'opaque') return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(rg) || [];
  const a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}
async function audio(req, u) {
  const c = await caches.open(AUD), p = u.pathname;
  if (p.includes('/audio-list/')) {
    const dir = p.split('/audio-list/')[1].replace(/\/$/, '') + '/';
    const names = (await c.keys()).map((k) => new URL(k.url).pathname).filter((x) => x.includes('/audio/' + dir)).map((x) => x.split('/').pop());
    return new Response(names.join(','), { headers: { 'Content-Type': 'text/plain' } });
  }
  if (p.includes('/audio-del/')) {
    const dir = '/audio/' + p.split('/audio-del/')[1].replace(/\/$/, '') + '/';
    for (const k of await c.keys()) if (new URL(k.url).pathname.includes(dir)) await c.delete(k);
    return new Response('ok');
  }
  const key = audKey(u), dl = u.searchParams.get('dl');
  if (dl) {
    if (!u.searchParams.get('force')) { const hit = await c.match(key); if (hit) return isolate(await ranged(req, hit)); }
    const res = await grab(dl);
    if (!res) return new Response('', { status: 502 });
    await c.put(key, res.clone());
    return isolate(await ranged(req, res));
  }
  const hit = await c.match(key);
  if (hit) return isolate(await ranged(req, hit));
  return new Response('', { status: 404 });
}
// the owner's own recording of a sound (…mp3?lr=<time>&id=<which>): fetched once from the school's database, kept, and played instead of the original.
// If it cannot be had (first time and no internet), the original is played.
self.window = self; try { importScripts('school-config.js'); } catch (e) {}
async function live(req, u) {
  const c = await caches.open(AUD), key = location.origin + '/live-rec/' + u.searchParams.get('id') + '?t=' + u.searchParams.get('lr'), F = self.SCHOOL.firebase;
  let hit = await c.match(key);
  if (!hit) try {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${F.projectId}/databases/(default)/documents/rec/${u.searchParams.get('id')}?key=${F.apiKey}`);
    if (r.ok) { hit = new Response(Uint8Array.from(atob((await r.json()).fields.a.stringValue), (x) => x.charCodeAt(0)), { headers: { 'Content-Type': 'audio/mpeg' } });
      for (const k of await c.keys()) if (k.url.startsWith(key.split('?')[0] + '?')) await c.delete(k);
      await c.put(key, hit.clone()); }
  } catch (e) {}
  if (hit) return isolate(await ranged(req, hit));
  const o = u.origin + u.pathname;
  try { const r = await fetch(o); if (r.ok) return isolate(await ranged(req, r)); } catch (e) {}
  const old = await (await caches.open(CACHE)).match(o); return old ? isolate(await ranged(req, old)) : new Response('', { status: 404 });
}
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const u = new URL(r.url);
  const sc = new URL(self.registration.scope).pathname;   // only the reciters' downloads at the top of the app — not the Qaaidah / Bridge sounds in their own folders
  if (u.pathname.startsWith(sc) && /^(audio|audio-list|audio-del)\//.test(u.pathname.slice(sc.length))) { e.respondWith(audio(r, u)); return; }
  if (u.searchParams.has('lr')) { e.respondWith(live(r, u)); return; }
  if (r.headers.get('range')) { e.respondWith(fetch(r).catch(async () => { const hit = await (await caches.open(CACHE)).match(r, { ignoreSearch: true }); if (hit) return ranged(r, hit); throw new Error('offline'); })); return; }   // sound and video: the server's own pieces (iPads need them)
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      // pages and code are always checked with the website first (the browser's own copy can be old)
      const res = await (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : /\.(?:js|css|html)$/.test(u.pathname) ? fetch(new Request(r, { cache: 'no-cache' })) : fetch(r));
      if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
      return isolate(res);
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return isolate(hit);
      throw err;
    }
  })());
});
