const CACHE_NAME = 'tdc-eventos-cache-v1';
const OFFLINE_URL = '/offline';

const URLS_TO_CACHE = [
  '/',
  '/manifest.json',
  OFFLINE_URL
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(URLS_TO_CACHE);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle same-origin requests to avoid breaking external APIs (like Supabase, Maps, etc.)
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
      (async () => {
        try {
          const networkResponse = await fetch(event.request);
          return networkResponse;
        } catch (error) {
          const cache = await caches.open(CACHE_NAME);
          const cachedResponse = await cache.match(OFFLINE_URL);
          if (cachedResponse) {
            return cachedResponse;
          }
          const fallbackResponse = await cache.match('/');
          if (fallbackResponse) {
            return fallbackResponse;
          }
          throw error;
        }
      })()
    );
  } else if (event.request.method === 'GET') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const networkResponse = await fetch(event.request);
          if (networkResponse.ok) {
             cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        } catch (error) {
          const cachedResponse = await cache.match(event.request);
          if (cachedResponse) {
            return cachedResponse;
          }
          throw error;
        }
      })()
    );
  }
});

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('TDC-Eventos-SyncDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('sync-queue')) {
        db.createObjectStore('sync-queue', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
};

const getAndClearQueue = async () => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sync-queue', 'readwrite');
    const store = tx.objectStore('sync-queue');
    const request = store.getAll();
    request.onsuccess = () => {
      const items = request.result;
      store.clear();
      resolve(items);
    };
    request.onerror = () => reject(request.error);
  });
};

self.addEventListener('sync', (event) => {
  if (event.tag === 'dashboard-sync') {
    event.waitUntil(
      (async () => {
        try {
          const items = await getAndClearQueue();
          if (items && items.length > 0) {
            // For a real app, you would send each item to your API via fetch().
            // In this client-only simulated backend, we just consume the queue.
            const allClients = await self.clients.matchAll();
            for (const client of allClients) {
              client.postMessage({ type: 'SYNC_COMPLETE', processedItems: items.length });
            }
          }
        } catch (err) {
          console.error("Background sync failed:", err);
          throw err; // throw so the browser can retry later
        }
      })()
    );
  }
});

// Listener para Eventos Push Reais / Backend Push API
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push Event received.');
  let data = { 
    title: 'Notificação G12', 
    body: 'Você tem uma nova atualização importante do sistema G12.',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'g12-push'
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icon-192x192.png',
    badge: data.badge || '/icon-192x192.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/notificacoes'
    },
    actions: [
      { action: 'open', title: 'Ver Detalhes', icon: '/icon-192x192.png' },
      { action: 'close', title: 'Fechar' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Listener para clique na Notificação
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification clicked: ', event.notification.tag);
  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  const targetUrl = event.notification.data?.url || '/notificacoes';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Procurar se já há uma janela aberta no site
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      // Se não houver, abre uma nova janela
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// Canal de message para simular notificações agendadas em segundo plano
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_SIMULATED_PUSH') {
    const { title, body, delay } = event.data;
    console.log(`[Service Worker] Scheduling simulated push in ${delay}ms`);
    
    setTimeout(() => {
      const options = {
        body: body,
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        vibrate: [200, 100, 200],
        data: {
          url: '/notificacoes'
        }
      };
      
      self.registration.showNotification(title, options);
    }, delay || 5000);
  }
});

