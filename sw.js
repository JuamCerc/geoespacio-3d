const CACHE_NAME = 'geoespacio-3d-v2';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './temas.js',
  './formulas.js',
  './graficos_problemas.js',
  './banco_problemas.js',
  './ejercicios.js',
  './simulacro.js',
  './motor3d.js',
  './pizarra.js',
  './inicio.js',
  './teoria_plana_1.js',
  './teoria_plana_2.js',
  './teoria_plana_3.js',
  './teoria_metricas_areas.js',
  './teoria_espacio.js',
  './sw.js',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-first with cache fallback for offline resilience and PWA installability
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return Response.error();
      })
  );
});
