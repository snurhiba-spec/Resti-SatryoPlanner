// Mode offline v2: halaman dibuka dari salinan di HP, lalu diperbarui diam-diam saat online
const CACHE = 'wp-v1';
const HALAMAN = './Wedding.html';

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.add(new Request(HALAMAN, { cache: 'reload' })).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || /firebasedatabase\.app|firebaseio\.com/.test(url.hostname)) return;
  const page = req.mode === 'navigate';
  if (!page && !['script', 'style', 'font'].includes(req.destination)) return;

  const opsi = { ignoreSearch: page, ignoreVary: true };
  const dariInternet = fetch(req).then(async res => {
    if (res.ok || res.type === 'opaque') {
      const cache = await caches.open(CACHE);
      await cache.put(req, res.clone());
    }
    return res;
  });
  e.waitUntil(dariInternet.catch(() => {}));
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const simpanan = (await cache.match(req, opsi)) || (page && await cache.match(HALAMAN, opsi));
    return simpanan || dariInternet;
  })());
});
