// Mode offline: pakai internet kalau ada, kalau tidak ada pakai salinan di HP
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || /firebasedatabase\.app|firebaseio\.com/.test(url.hostname)) return;
  const page = req.mode === 'navigate';
  if (!page && !['script', 'style', 'font'].includes(req.destination)) return;
  e.respondWith((async () => {
    const cache = await caches.open('wp-v1');
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') await cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req, { ignoreSearch: page })) || Response.error();
    }
  })());
});
