// Aplikacja otwiera się bez zasięgu. Pliki bierzemy z sieci, a gdy jej brak albo jest wolna, z pamięci telefonu.
const PAMIEC = 'planer-v1';
const PLIKI = ['./', 'index.html', 'styl.css', 'logika.js', 'app.js', 'manifest.webmanifest', 'figtree.woff2', 'figtree-ext.woff2', 'ikona-180.png', 'ikona-192.png', 'foto/talerz.jpg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(PAMIEC).then((c) => c.addAll(PLIKI.map((p) => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== PAMIEC).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const zapisz = (r) => { if (r.ok) { const k = r.clone(); caches.open(PAMIEC).then((c) => c.put(e.request, k)); } return r; };
  const zPamieci = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  if (/\.(jpg|png|woff2)$/.test(u.pathname)) { e.respondWith(zPamieci().then((r) => r || fetch(e.request).then(zapisz))); return; }
  e.respondWith((async () => {
    const siec = fetch(e.request, { cache: 'no-cache' }).then(zapisz);
    siec.catch(() => {});
    const r = await Promise.race([siec.catch(() => null), new Promise((ok) => setTimeout(() => ok(null), 2500))]);
    return r || (await zPamieci()) || siec;
  })());
});
