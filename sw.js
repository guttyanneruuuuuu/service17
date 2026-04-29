/* Doodle Earth — Service Worker (basic offline shell) */
const VERSION = "de-v1.0.0";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/css/main.css",
  "./assets/js/config.js",
  "./assets/js/security.js",
  "./assets/js/analytics.js",
  "./assets/js/storage.js",
  "./assets/js/canvas.js",
  "./assets/js/map.js",
  "./assets/js/tour.js",
  "./assets/js/share.js",
  "./assets/js/app.js",
  "./assets/icons/favicon.svg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k!==VERSION).map(k => caches.delete(k)))
  ).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);
  // 同オリジンのみキャッシュ・フォールバック
  if(url.origin === location.origin){
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match("./index.html")))
    );
  }
});
