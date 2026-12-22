const CACHE_NAME = 'disney-concierge-v3.0.0';
const CORE_ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.webmanifest', './kotora-192.png','./kotora-512.png','./park.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('disney-concierge-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.match(event.request,{cacheName:CACHE_NAME}).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => event.request.mode==='navigate'?caches.match('./index.html',{cacheName:CACHE_NAME}):Response.error())));
});

