// Lets the game run with no internet. Tries the network first so updates show up right away.
// Change the number whenever any file changes.
const CACHE = 'pocket-beasties-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'js/main.js', 'js/app.js', 'js/rules.js', 'js/pix.js', 'js/beasts.js', 'js/places.js', 'js/home.js', 'js/gym.js', 'js/fight.js', 'js/screens.js', 'js/sound.js', 'js/qr.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pocket-beasties-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    net.catch(() => {}); // on slow or no signal, use the saved copy after 2 seconds
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2000))]);
  })());
});
