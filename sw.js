// Aplikacja otwiera się bez zasięgu. Jej pliki pobieramy w komplecie przy nowej wersji i podajemy z pamięci
// telefonu, żeby nigdy nie wymieszały się stare z nowymi. Numer wersji wpisuje zbuduj.sh.
const PAMIEC = 'planer-3d6f9a64af';
const ZDJECIA = 'planer-zdjecia';
const APLIKACJA = [
  './',
  'index.html',
  'styl.css',
  'logika.js',
  'app/pomoc.js',
  'app/dane.js',
  'app/ekrany.js',
  'app/panele.js',
  'app/akcje.js',
  'app/edycja.js',
  'app/start.js',
  'manifest.webmanifest',
  'figtree.woff2',
  'figtree-ext.woff2',
  'ikona-180.png',
  'ikona-192.png',
  'foto/talerz.jpg'
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(PAMIEC)
      .then((c) => c.addAll(APLIKACJA.map((p) => new Request(p, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  )
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((n) => n !== PAMIEC && n !== ZDJECIA).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const siec = () =>
    fetch(e.request).then((r) => {
      if (r.ok && /\/foto\//.test(u.pathname)) {
        const k = r.clone();
        e.waitUntil(caches.open(ZDJECIA).then((c) => c.put(e.request, k)));
      }
      return r;
    });
  e.respondWith(
    caches
      .match(e.request, { ignoreSearch: true })
      .then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : null))
      .then((r) => r || siec())
  );
});
