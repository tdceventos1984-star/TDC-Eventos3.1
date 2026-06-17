/// <reference lib="webworker" />

export default null;
declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'tdc-pwa-cache-v2';
const CORE_ASSETS = [
  '/',
  '/manifest.json',
  '/offline'
];

self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Precaching core assets');
      return cache.addAll(CORE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event: FetchEvent) => {
  // Only handle same-origin requests to avoid breaking external APIs (like Supabase)
  try {
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) {
      return;
    }
  } catch (e) {
    // If URL parsing fails, ignore and let network handle it
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const offlinePage = await cache.match('/offline');
        if (offlinePage) {
          return offlinePage;
        }
        const homePage = await cache.match('/');
        return homePage || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      })
    );
  } else if (event.request.method === 'GET' && !event.request.url.startsWith('chrome-extension://')) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        }).catch((error) => {
          console.error('[Service Worker] Fetch failed:', error);
          throw error;
        });
      })
    );
  }
});
