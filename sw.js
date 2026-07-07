// Nombre del almacenamiento en caché
const CACHE_NAME = 'utsp-vigo-registros-v1';

// Archivos y scripts CDN que deben ser guardados localmente para su uso offline
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.1/jspdf.plugin.autotable.min.js'
];

// Evento de instalación: descargamos y guardamos en caché los recursos principales
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Descargando y guardando librerías y app en caché...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

// Evento de activación: limpia cachés antiguas si se actualiza la versión de la app
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Eliminando caché antigua obsoleta:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Evento fetch: intercepta peticiones. Si el archivo está en la caché local (incluso sin internet), lo sirve de inmediato
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse; // Retorna desde caché local instantáneamente
        }
        return fetch(event.request); // Si no está en caché, va a internet
      }).catch(() => {
        // Fallback por si acaso falla todo y se pide la raíz
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      })
  );
});