// Garde l'application disponible sans réseau. Réseau d'abord, copie locale sinon.
const CACHE = 'gtt-v6';
const FILES = [
  "app/",
  "app/manifest.webmanifest",
  "gerant/",
  "gerant/manifest.webmanifest",
  "assets/css/app.css",
  "assets/css/immersif.css",
  "assets/vendor/supabase.js",
  "assets/fonts/outfit.woff2",
  "assets/fonts/instrument-sans.woff2",
  "assets/icons/client-192.png",
  "assets/icons/gerant-192.png",
  "assets/js/config.js",
  "assets/js/qrcode.js",
  "assets/js/ui.js",
  "assets/js/phone.js",
  "assets/js/airports.js",
  "assets/js/demo.js",
  "assets/js/store.js",
  "assets/js/art.js",
  "assets/js/fx.js",
  "assets/js/core.js",
  "assets/js/client.js",
  "assets/js/gerant.js"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // les données Supabase ne sont jamais mises en cache ici
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !u.search) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match(u.pathname.includes('/gerant') ? 'gerant/' : 'app/') : Response.error())));
});
