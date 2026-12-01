const CACHE = 'eq-shell-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './assets/css/app.css',
  './assets/js/config.js', './assets/js/app.js', './assets/img/e-qeza-logo.webp',
  './assets/img/e-qeza-logo-1x1.webp', './assets/icons/icon-32.png',
  './assets/vendor/leaflet/leaflet.js', './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/supabase/supabase.js', './assets/vendor/inter/wght.css',
  './assets/vendor/inter/files/inter-latin-wght-normal.woff2', './assets/vendor/inter/files/inter-latin-ext-wght-normal.woff2',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png'];
addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));
addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('eq-shell-') && key !== CACHE).map(key => caches.delete(key))))
));
addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(registration.scope);
  if (!SHELL.some(path => new URL(path, scope).pathname === url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(url.pathname).then(
    cached => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())
  )));
});
