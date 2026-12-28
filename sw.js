/* Service worker: network first, cache as offline fallback. */
const CACHE = 'morningstar-v240';
const SHELL = ['./', './index.html', './js/rename.js?v=1', './login.html', './css/login-dune.css?v=9', './js/login.js', './js/i18n.js', './css/style.css', './css/theme.css', './css/buttons.css', './css/desktop.css', './css/dash.css?v=67', './js/formquiz.js?v=1', './js/study.js?v=91', './js/sync.js?v=1', './js/dash.js?v=12', './js/config.js', './icon.svg', './img/logo.png', './img/logo.svg', './img/wordmark.png', './manifest.webmanifest'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  const versionedData = url.pathname.startsWith(new URL('./data/', self.registration.scope).pathname)
    && url.searchParams.has('v') && req.cache !== 'reload';

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (versionedData) {
      const cached = await cache.match(req);
      if (cached) return cached;
    }
    try {
      const response = await fetch(req, { cache: 'no-cache' });
      if (response.ok) e.waitUntil(cache.put(req, response.clone()).catch(() => {}));
      return response;
    } catch (error) {
      const cached = await cache.match(req) || await cache.match(new URL(url.pathname, url.origin).href);
      if (cached) return cached;
      throw error;
    }
  })());
});
