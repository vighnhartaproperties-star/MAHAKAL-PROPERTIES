self.addEventListener('install', (event) => {
  event.waitUntil(caches.open('mahakal-leads-v1').then(cache => cache.addAll(['/','/index.html'])));
});
self.addEventListener('fetch', (event) => {
  event.respondWith(caches.match(event.request).then(r => r || fetch(event.request)));
});