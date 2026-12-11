const CACHE_NAME = 'teen-patti-diamond-v79';
const APP_SHELL = [
  './', './index.html', './login.html', './lobby.html', './app.html', './game.html', './manifest.json', './supabase-config.js',
  './icon-192.svg', './icon-512.svg',
  './teen-patti-diamond-logo.png', './bg-diamond.png',
  './assets/images/frm1.png',
  './assets/images/1000049125-512x512.png',
  './assets/images/1000049126-512x512.png',
  './assets/images/1000049370-512x512.png',
  './assets/images/1000049372-512x512.png',
  './assets/images/1000049373-512x512.png',
  './assets/images/1000049624-512x512.png'
];

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache each resource independently so one missing/slow file cannot block app updates.
    await Promise.allSettled(APP_SHELL.map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('teen-patti-diamond-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocument = req.mode === 'navigate' || req.destination === 'document';
  if (isDocument) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(new Request(req, { cache: 'no-store' }));
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (error) {
        return (await caches.match(req)) || (await caches.match('./login.html')) || Response.error();
      }
    })());
    return;
  }

  // Network-first for same-origin assets so installed apps receive new files.
  event.respondWith((async () => {
    try {
      const fresh = await fetch(new Request(req, { cache: 'no-store' }));
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(req, fresh.clone());
      }
      return fresh;
    } catch (error) {
      return (await caches.match(req)) || Response.error();
    }
  })());
});
