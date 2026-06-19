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

// Listener para Push Notifications reais ou simuladas
self.addEventListener('push', (event: any) => {
  console.log('[Service Worker] push event received', event);
  let payload = { title: 'TDC Eventos G12', body: 'Nova atualização disponível!' };
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (e) {
      payload.body = event.data.text();
    }
  }

  const options: any = {
    body: payload.body,
    icon: '/logo-192.png',
    badge: '/logo-192.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '2'
    }
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, options)
  );
});

// Listener para mensagens especiais enviadas pela aplicação (como simulação de push com timer)
self.addEventListener('message', (event: any) => {
  console.log('[Service Worker] message received', event.data);
  if (event.data && event.data.type === 'SCHEDULE_SIMULATED_PUSH') {
    const { title, body, delay } = event.data;
    
    // Simula atraso usando setTimeout no Service Worker
    setTimeout(() => {
      const options: any = {
        body: body,
        icon: '/logo-192.png',
        badge: '/logo-192.png',
        vibrate: [200, 100, 200],
        data: {
          url: '/notificacoes'
        }
      };
      self.registration.showNotification(title, options);
    }, delay || 1000);
  }
});

// Listener para clique na notificação
self.addEventListener('notificationclick', (event: any) => {
  console.log('[Service Worker] notificationclick event', event);
  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/notificacoes';


  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Se já houver uma aba aberta com o nosso site, foca nela
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          // Navega para a URL correta e foca
          if (client.url !== self.location.origin + urlToOpen) {
            client.navigate(urlToOpen);
          }
          return client.focus();
        }
      }
      // Caso contrário, abre uma nova aba
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});

