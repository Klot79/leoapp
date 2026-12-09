/* Offline-Speicher: App-Dateien und Audios werden nach dem ersten Laden zwischengespeichert. */
const CACHE = "leo-v3";
const CORE = ["./", "index.html", "style.css", "app.js", "data.js", "manifest.webmanifest", "icons/leo.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* Zuerst aus dem Internet laden (damit Updates sofort ankommen), offline aus dem Speicher. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
