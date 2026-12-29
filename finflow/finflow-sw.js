// Hosted FinFlow only: keep app cache separate from other portfolio projects.
const CACHE = 'finflow-v4';
const PREVIOUS_CACHE = 'finflow-v3';
const scope = new URL(self.registration.scope);
const APP = new URL('index.html', scope).href;
const MANIFEST = new URL('finflow-manifest.json', scope).href;
const ASSETS = [APP, MANIFEST];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.delete(PREVIOUS_CACHE).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only serve the two entry URLs, not unrelated routes or resources.
  const appNavigation = request.mode === 'navigate' &&
    url.origin === scope.origin &&
    (url.pathname === scope.pathname || url.pathname === new URL(APP).pathname);
  if (!appNavigation && url.href !== MANIFEST) return;
  const key = appNavigation ? APP : MANIFEST;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) {
        try { await cache.put(key, response.clone()); } catch { /* online response still works */ }
      }
      return response;
    } catch (error) {
      const cached = await cache.match(key);
      if (cached) return cached;
      throw error;
    }
  })());
});
