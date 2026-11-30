const prefix = "weft-cloth-lab-pages-";
const cacheName = prefix + "21cd507d573d";
const files = ["./index.html", "./model.js", "./textures.js"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (request.method !== "GET" || url.origin !== scope.origin) return;
  if (request.mode === "navigate" && (url.pathname === scope.pathname || url.pathname === new URL("./index.html", scope).pathname)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match("./index.html")).then(page => page || fetch(request)));
  } else if (files.some(file => new URL(file, scope).href === url.href)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(request)).then(asset => asset || fetch(request)));
  }
});
