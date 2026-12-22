/* GPM NOTULEN RT PWA v1.2.0 — cache app shell, never cache GAS API */
const CACHE_NAME = 'gpm-notulen-rt-v1.2.0';
const APP_SHELL = ['./','./index.html','./manifest.webmanifest','./koi-app-icon-192.png','./koi-app-icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(APP_SHELL))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => key.startsWith('gpm-notulen-rt-') && key !== CACHE_NAME)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
      }
      return res;
    }).catch(async () =>
      (await caches.match('./index.html')) ||
      (await caches.match('./')) ||
      new Response('Aplikasi belum tersimpan. Sambungkan internet lalu buka kembali.',
        {headers:{'Content-Type':'text/plain; charset=utf-8'}})
    ));
    return;
  }

  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
    }
    return res;
  })));
});
