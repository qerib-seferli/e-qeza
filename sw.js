const CACHE = 'eq-shell-v5';
const SHELL = ['./', './index.html', './vetendas.html', './dispetcer.html', './icraci.html', './rehber.html', './administrator.html',
  './assets/js/controls.js?v=5', './assets/js/media.js?v=4', './manifest.webmanifest', './assets/css/app.css?v=5',
  './assets/vendor/heic2any/heic2any.min.js', './assets/img/adsea-wave.webp', './assets/img/adsea-loading.webp', './assets/img/eqaza-badge.webp', './assets/img/adsea-crew.webp', './assets/js/config.js', './assets/js/app.js?v=5', './assets/img/e-qeza-logo.webp',
  './assets/img/e-qeza-logo-1x1.webp', './assets/icons/icon-32.png',
  './assets/vendor/leaflet/leaflet.js', './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/supabase/supabase.js', './assets/vendor/inter/wght.css',
  './assets/vendor/inter/files/inter-latin-wght-normal.woff2', './assets/vendor/inter/files/inter-latin-ext-wght-normal.woff2',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png'];
addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(path=>new Request(new URL(path,registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('eq-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(()=>self.clients.claim())
));
addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(registration.scope);
  if (!SHELL.some(path => new URL(path, scope).pathname === url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then(
    cached => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())
  )));
});
