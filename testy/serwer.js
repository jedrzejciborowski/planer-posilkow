// Serwer do prób: podaje aplikację i udaje wdrożony skrypt. node testy/serwer.js kopia-bazy.json
const http = require('http'), fs = require('fs'), path = require('path');
const f = require('./falszywy-arkusz')(JSON.parse(fs.readFileSync(process.argv[2]))); f.ctx.przygotuj();
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p === '/kod') return r.end('PL1.' + Buffer.from(JSON.stringify({ u: 'http://localhost:8123/exec', k: f.W.KLUCZ })).toString('base64url'));
  if (p === '/exec') { let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => setTimeout(() => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(f.post(JSON.parse(b)))); }, 150)); return; }
  const c = path.join(__dirname, '..', p === '/' ? 'index.html' : path.normalize(p));
  fs.readFile(c, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[c.split('.').pop()] || 'text/plain'); r.end(d); });
}).listen(8123, () => console.log('http://localhost:8123'));
