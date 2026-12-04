const SCOPE = self.registration.scope;
const PREFIX = `wargrid:${SCOPE}:`;
const CACHE = `${PREFIX}v2`;
const ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.webmanifest'].map(path => new URL(path, SCOPE).href);
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !ASSETS.includes(event.request.url)) return;
  event.respondWith(fetch(event.request).catch(async () => (await (await caches.open(CACHE)).match(event.request)) || Response.error()));
});
