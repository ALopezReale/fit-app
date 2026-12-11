// Forja — service worker: la app entera queda guardada en el teléfono y abre sin internet.
const VERSION = 'forja-1.0.0';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css?v=1.0.0', 'js/app.js?v=1.0.0',
  'js/data.js', 'js/figures.js', 'js/store.js', 'js/bible.js',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero lo guardado (abre al instante, con o sin señal); de fondo se actualiza si hay internet.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then((c) =>
      c.match(req, { ignoreSearch: req.mode === 'navigate' }).then((hit) => {
        const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
        if (hit) { e.waitUntil(net); return hit; }
        return net.then((res) => res || c.match('index.html'));
      })
    )
  );
});
