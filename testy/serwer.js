// STARY=1 udaje skrypt sprzed wersji 2.
// Serwer do prób: podaje aplikację i udaje wdrożony skrypt. node testy/serwer.js [kopia-bazy.json]
const http = require('http'), fs = require('fs'), path = require('path');
const f = require('./falszywy-arkusz')(JSON.parse(process.argv[2] ? fs.readFileSync(process.argv[2]) : JSON.stringify(require('./baza')))); f.ctx.przygotuj();
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const PORT = process.env.PORT || 8123;
http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/kod') return r.end('PL1.' + Buffer.from(JSON.stringify({ u: 'http://localhost:' + PORT + '/exec', k: f.W.KLUCZ })).toString('base64url'));
  if (p === '/exec') { let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => setTimeout(() => { r.setHeader('content-type', 'application/json'); const o = f.post(JSON.parse(b)); if (process.env.STARY) delete o.wersja; r.end(JSON.stringify(o)); }, 150)); return; }
  const c = path.join(__dirname, '..', p === '/' ? 'index.html' : path.normalize(p));
  fs.readFile(c, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[c.split('.').pop()] || 'text/plain'); r.end(d); });
}).listen(PORT, () => console.log('http://localhost:' + PORT));
