const CACHE_NAME = 'geoespacio-3d-v9';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './temas.js',
  './cursos.js',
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
  './teoria_aritmetica_1.js',
  './teoria_aritmetica_2.js',
  './teoria_algebra_1.js',
  './teoria_algebra_2.js',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'no-store' })))
    )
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
    ).then(() => self.clients.claim())
  );
});

// Bypass total a cross-origin (CDNs) + Network-First estricto para HTML y assets locales
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Ignorar por completo peticiones de otro origen (Tailwind CDN, KaTeX, Three.js, Lucide, etc.)
  if (url.origin !== self.location.origin) {
    return;
  }

  const isHtmlNav =
    request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  if (isHtmlNav) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, clone);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = (await caches.match(request)) || (await caches.match('./index.html'));
          return cached || Response.error();
        })
    );
    return;
  }

  // Assets locales (.js, .css, manifest, iconos): Network-First con actualización de caché
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, clone);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        return cached || Response.error();
      })
  );
});
