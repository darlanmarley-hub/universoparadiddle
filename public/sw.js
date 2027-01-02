const CACHE_NAME = 'universo-paradiddle-offline-v1';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/samples/hhf.wav',
  '/samples/hihat-closed.wav',
  '/samples/hihat-open.wav',
  '/samples/kick-01.wav',
  '/samples/ride-01.wav',
  '/samples/snare-01.wav',
  '/samples/snare-02.wav',
  '/samples/tom-01.wav',
  '/samples/tom-02.wav',
  '/samples/tom-03.wav',
  '/samples/black-pearl/hh-open.wav',
  '/samples/black-pearl/hh.wav',
  '/samples/black-pearl/hhf.wav',
  '/samples/black-pearl/kick.wav',
  '/samples/black-pearl/lt.wav',
  '/samples/black-pearl/mt.wav',
  '/samples/black-pearl/ride.wav',
  '/samples/black-pearl/snareL.wav',
  '/samples/black-pearl/snareR.wav',
  '/samples/black-pearl/st.wav',
  '/samples/ludwig/hh-open.wav',
  '/samples/ludwig/hh.wav',
  '/samples/ludwig/hhf.wav',
  '/samples/ludwig/kick.wav',
  '/samples/ludwig/lt.wav',
  '/samples/ludwig/mt.wav',
  '/samples/ludwig/ride.wav',
  '/samples/ludwig/snareL.wav',
  '/samples/ludwig/snareR.wav',
  '/samples/ludwig/st.wav',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_ALL_OFFLINE') {
    const extraUrls = Array.isArray(event.data.urls) ? event.data.urls : [];
    const allUrls = Array.from(new Set([...CORE_ASSETS, ...extraUrls]));
    event.waitUntil(
      caches.open(CACHE_NAME).then(async (cache) => {
        await Promise.allSettled(
          allUrls.map(async (url) => {
            try {
              const res = await fetch(url, { cache: 'reload' });
              if (res && res.ok) {
                await cache.put(url, res);
              }
            } catch {
              // Ignore individual fetch errors
            }
          })
        );
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ ok: true });
        }
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache version.json so update checks always see the latest GitHub/Vercel deploy
  if (url.pathname === '/version.json') return;

  // Navigation requests: network first with offline index.html fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return (await caches.match('/index.html')) || (await caches.match('/'));
        })
    );
    return;
  }

  // Static assets, JS/CSS bundles, audio samples, icons: cache-first, then network
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
