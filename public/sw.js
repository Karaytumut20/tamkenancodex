const CACHE_NAME = 'primesec-pwa-cache-v3';
const OFFLINE_URL = '/offline.html';

const ASSETS_TO_CACHE = [
  OFFLINE_URL,
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith('primesec-pwa-cache-') && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const navigation = request.mode === 'navigate';
  const asset = url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/images/');
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      (!navigation && (!asset || url.search)) || request.headers.has('range') ||
      /^\/(admin|api|supabase|whatsapp)(\/|$)/.test(url.pathname)) return;

  // Keep the network response independent of background cache writes.
  const network = fetch(request);
  event.waitUntil(network.then(async (response) => {
    if (url.search || response.status !== 200 || response.redirected ||
        /private|no-store/i.test(response.headers.get('Cache-Control') || '')) return;
    const copy = response.clone();
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, copy);
  }).catch(() => {}));

  event.respondWith(network.catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    if (navigation) return (await cache.match(OFFLINE_URL)) || Response.error();
    return Response.error();
  }));
});
