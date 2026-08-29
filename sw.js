// Service worker de GéoTableau : met l'appli en cache pour qu'elle fonctionne hors-ligne
// après une première ouverture en ligne (nécessaire sur écran d'accueil iPad/iPhone).
const CACHE_NAME = 'geotableau-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon-180.png',
  './apple-touch-icon-167.png',
  './apple-touch-icon-152.png',
  './apple-touch-icon-120.png',
  './favicon-32.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Réseau en priorité (pour avoir la dernière version quand on est en ligne),
// mais bascule automatiquement sur le cache dès que le réseau échoue (hors-ligne).
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached => cached || caches.match('./index.html'))
      )
  );
});
