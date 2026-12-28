/* Tracker offline cache. Bump V when the app files change. */
const V = "lantern-deeds-v70";
const SHELL = ["./", "index.html", "look.css", "vendor/lexend-latin-wght-normal.woff2", "vendor/lexend-latin-ext-wght-normal.woff2", "app.js", "art.js", "data.js", "pdf.js", "qtimport.js", "config.js", "../school-config.js", "../duaas/duaas.json", "../img/stamp.png", "../img/stamp-ahmadullah.png",
  "logo.png", "logo-white.png", "logo-banner.png", "bas-white.png", "icon.png", "icon-192.png", "icon-512.png",
  "manifest.webmanifest", "vendor/firebase-bundle.js", "vendor/jspdf.umd.min.js", "vendor/xlsx.full.min.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "vendor/baloo-2-latin-600-normal.woff2", "vendor/baloo-2-latin-800-normal.woff2", "vendor/amiri-arabic-700-normal.woff2", "vendor/great-vibes-latin-400-normal.woff2", "vendor/mr-dafoe-latin-400-normal.woff2", "android.js", "tilaawah.js", "tilaawah-icon.png", "stamp.png", "../img/as-suffa-building.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('lantern-deeds-')).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Firebase traffic goes straight to the network
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    // always ask the website for the newest copy (not the browser's own 10-minute one), kept without its "?…" so the next opening finds it
    const net = fetch(u.href, { cache: "no-cache" }).then(r => { if (r.ok && r.status === 200) c.put(u.origin + u.pathname, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
