const cacheName = 'zhbk-barca-v7';
const files = ['./','./index.html','./glass.css?v=7','./formulas.js?v=6','./pwa.js?v=5','./exam.js?v=5','./stadium.jpg','./app.webmanifest','./barca-180.png','./barca-192.png','./barca-512.png','./Involve-Regular.ttf','./Involve-Bold.ttf'];
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('zhbk-barca-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(()=>caches.open(cacheName).then(cache=>cache.match('./index.html'))));
  } else if (!request.headers.has('range')) {
    event.respondWith(caches.open(cacheName).then(cache=>cache.match(request)).then(cached=>cached||fetch(request)));
  }
});
