// Offline-Cache: App läuft nach dem ersten Öffnen ohne Internet.
const CACHE = "stundenkonto-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  // Nur eigene alte Caches löschen – die Einkaufsliste im Unterordner hat ihren eigenen.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("stundenkonto-") && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).pathname.includes("/einkaufsliste/")) return; // eigene App mit eigenem Service Worker
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match("index.html"))));
});
