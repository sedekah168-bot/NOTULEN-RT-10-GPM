/* GPM NOTULEN RT — Service Worker
 * Cache hanya shell aplikasi. Operasi data tetap membutuhkan koneksi ke backend GAS.
 */
const CACHE_NAME = 'gpm-notulen-rt-shell-v1.0.4';
const APP_SHELL = [
  './',
  './Index.html',
  './manifest.webmanifest',
  './koi-app-icon-192.png',
  './koi-app-icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('gpm-notulen-rt-shell-') && key !== CACHE_NAME)
            .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./Index.html', copy));
        }
        return response;
      }).catch(async () =>
        (await caches.match('./Index.html')) ||
        (await caches.match('./')) ||
        new Response('Aplikasi belum tersedia offline. Buka kembali saat terhubung internet.',
          { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
