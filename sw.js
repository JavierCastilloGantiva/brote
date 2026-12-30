// Guarda la app en el celular para que abra sin internet.
// Al publicar cambios, sube el número de versión.
const CACHE = 'brote-v3';
const FILES = ['./', './index.html', './style.css', './art.js', './dinero.js', './app.js', './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('brote-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Responde desde lo guardado. Los archivos de la app se cambian todos juntos al subir la versión.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: !font });
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) {
      if (e.request.mode === 'navigate') return c.match('./index.html');
      throw err;
    }
  })());
});
