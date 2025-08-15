const CACHE_NAME = 'pixelpwa-v1';
const ASSETS = [
  '.',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).catch(()=>{}))
  );
});