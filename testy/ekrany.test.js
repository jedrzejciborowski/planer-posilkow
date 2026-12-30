// Klika aplikację w przeglądarce. Wymaga Playwrighta: node testy/ekrany.test.js [katalog na zrzuty]
const { chromium } = require('playwright'), { spawn } = require('child_process'), A = require('assert'), path = require('path');
const ZRZUTY = process.argv[2], D = '2026-12-23', D1 = '2026-12-24', KROK = 6000;
const serwery = [];
const serwer = (port, env = {}) => new Promise((ok) => { const s = spawn('node', [path.join(__dirname, 'serwer.js')], { env: { ...process.env, PORT: port, ...env } }); serwery.push(s); s.stdout.once('data', () => ok('http://localhost:' + port)); });
const bledyStrony = [];
let b;
async function telefon(adres, sw = 'block') {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: ZRZUTY ? 2 : 1, serviceWorkers: sw, locale: 'pl-PL', timezoneId: 'Europe/Warsaw' });
  c.setDefaultTimeout(KROK);
  await c.addInitScript(() => { window.PLANER_TEST = 1; });
  const p = await c.newPage(); await p.clock.setFixedTime(new Date(D + 'T12:00:00+01:00'));
  p.on('pageerror', (e) => bledyStrony.push(e.message));
  await p.goto(adres + '/'); p.kod = await (await c.request.get(adres + '/kod')).text();
  await p.fill('#kod', p.kod); await p.click('form .g'); await p.waitForSelector('.nav');
  p.idz = async (h) => { await p.evaluate((x) => { location.hash = x; }, '#/' + h); await p.waitForTimeout(80); };
  p.stan = () => p.evaluate(() => D.st);
  p.dymek = () => p.textContent('#dymek');
  p.wyslane = () => p.waitForFunction(() => !D.ops.length && !trwa);
  p.zrzut = async (n) => { if (ZRZUTY) await p.screenshot({ path: path.join(ZRZUTY, n + '.png') }); };
  p.zaplanuj = async (d, m, danie) => { await p.idz('planuj/' + encodeURIComponent(d + '/' + m)); await p.click(`.danie:has-text("${danie}")`); await p.waitForTimeout(150); };
  return p;
}
const testy = [], t = (n, f) => testy.push([n, f]);

t('dodanie z przepisu pyta przed zamianą, cofnij oddaje danie', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 'o', 'Butter chicken');
  await p.idz('przepis/Pizza%20domowa'); await p.click('text=Dodaj do planu'); await p.zrzut('dodaj'); await p.click('.pan .trzy .g');
  A.match(await p.textContent('.pan'), /jest już Butter chicken/); A.equal((await p.stan()).plan[D + '|o'].p, 'Butter chicken');
  await p.click('.pan .g'); A.equal((await p.stan()).plan[D + '|o'].p, 'Pizza domowa'); await p.zrzut('cofnij');
  await p.click('#dymek button'); A.equal((await p.stan()).plan[D + '|o'].p, 'Butter chicken'); await p.wyslane(); A.equal((await p.stan()).plan[D + '|o'].p, 'Butter chicken');
});
t('„Gotuję też na” ostrzega o zajętym dniu i mówi, co zastąpił', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D1, 's', 'Owsianka'); await p.idz('planuj/' + encodeURIComponent(D + '/s'));
  await p.click('.zolta .dni button >> nth=0'); A.match(await p.dymek(), /jest już: Owsianka/);
  await p.click('.danie:has-text("Szakszuka")'); A.match(await p.dymek(), /Zamiast: Owsianka/);
  await p.click('#dymek button'); A.equal((await p.stan()).plan[D1 + '|s'].p, 'Owsianka'); A.equal((await p.stan()).plan[D + '|s'], undefined);
});
t('formularz produktu zachowuje wpis, gdy przyjdzie zmiana z drugiego telefonu', async (u) => {
  const p = await telefon(u), q = await telefon(u); await p.idz('miejsce/Blat'); await p.fill('#nowe', 'ser'); await p.click('.dopisz .g');
  await p.fill('#p-n', 'Ser gouda'); await p.selectOption('#p-d', 'Pieczywo'); await q.idz('ustawienia'); await q.click('[aria-label="Porcje: więcej"]'); await q.wyslane();
  await p.evaluate(() => synchro()); A.equal((await p.stan()).ust.porcje, 4); A.equal(await p.inputValue('#p-n'), 'Ser gouda'); A.equal(await p.inputValue('#p-d'), 'Pieczywo');
  A.equal(await p.evaluate(() => document.activeElement.id), 'p-n');
});
t('klawiatura: fokus zostaje na przycisku, Escape zamyka panel i wraca', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 's', 'Owsianka'); await p.idz('zakupy'); await p.focus('.poz'); await p.keyboard.press('Enter');
  A.equal(await p.evaluate(() => document.activeElement.dataset.v), 'Mleko'); await p.focus('text=Kupione'); await p.keyboard.press('Enter');
  A(await p.evaluate(() => document.querySelector('#panel').contains(document.activeElement) && document.querySelector('#app').inert));
  await p.keyboard.press('Escape'); A.equal(await p.locator('.pan').count(), 0); A.equal(await p.evaluate(() => document.activeElement.dataset.a), 'koniec');
});
t('rozłączenie w trakcie synchronizacji nie zostawia danych', async (u) => {
  const p = await telefon(u); await p.route('**/exec', async (r) => { await new Promise((k) => setTimeout(k, 700)); await r.continue().catch(() => {}); });
  await p.idz('ustawienia'); await p.click('text=Synchronizuj'); await p.click('section.karta >> text=Rozłącz'); await p.click('.pan .g'); await p.waitForTimeout(1200);
  A.equal(await p.evaluate(() => localStorage.planer), undefined); A(await p.isVisible('#kod'));
});
t('nowy kod: zły zostawia poprzedni, dobry wysyła zaległe zmiany', async (u) => {
  const p = await telefon(u); await p.evaluate(() => { D.k = 'zly'; }); await p.idz('ustawienia'); await p.click('[aria-label="Porcje: więcej"]');
  await p.waitForSelector('text=Klucz się nie zgadza'); A.equal(await p.evaluate(() => D.ops.length), 1); await p.click('button:text-is("Wklej nowy kod")'); await p.zrzut('nowykod');
  const zly = 'PL1.' + Buffer.from(JSON.stringify({ u: u + '/exec', k: 'inny' })).toString('base64url'); await p.fill('#nowykod', zly); await p.click('.pan .g');
  await p.waitForFunction(() => /nie działa/.test(document.querySelector('#dymek').textContent)); A.equal(await p.evaluate(() => D.k), 'zly');
  await p.fill('#nowykod', p.kod); await p.click('.pan .g'); await p.wyslane(); A.equal((await p.stan()).ust.porcje, 4); A.equal(await p.locator('.pan').count(), 0);
});
t('porcje dla gości z planu i z przepisu', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 'o', 'Schabowe'); await p.idz('planuj/' + encodeURIComponent(D + '/o')); await p.click('[aria-label$="|o: więcej"]'); await p.click('[aria-label$="|o: więcej"]'); await p.zrzut('goscie');
  await p.wyslane(); A.equal((await p.stan()).plan[D + '|o'].n, 5); await p.idz('zakupy'); A.match(await p.textContent('.poz:has-text("Bataty") .il'), /^1 kg$/);
  await p.idz('przepis/Butter%20chicken'); await p.click('[aria-label="Więcej porcji"]'); await p.click('text=Dodaj do planu'); await p.click('.pan .dni button >> nth=1'); await p.click('.pan .trzy .g'); A.equal((await p.stan()).plan[D1 + '|o'].n, 4);
});
t('powtórz poprzedni tydzień bez odznaczonych dań', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 'o', 'Butter chicken'); await p.zaplanuj(D1, 's', 'Owsianka'); await p.idz('tydzien/2026-12-30'); await p.click('text=Powtórz poprzedni tydzień');
  await p.click('.pan .wybor:has-text("Owsianka")'); await p.zrzut('powtorz'); await p.click('.pan .g'); const s = await p.stan(); A.equal(s.plan['2026-12-30|o'].p, 'Butter chicken'); A.equal(s.plan['2026-12-31|s'], undefined);
});
t('paragon uzupełnia inwentarz', async (u) => {
  const p = await telefon(u); await p.idz('inwentarz'); await p.zrzut('inwentarz'); await p.click('section:has-text("Zakupy z 21 grudnia") button'); await p.click('[aria-label="Jajka: mniej"]'); await p.click('.pan .stan'); await p.zrzut('paragon'); await p.click('.pan .g');
  await p.wyslane(); const s = await p.stan(), x = (n) => s.produkty.find((y) => y.n === n).stan; A.equal(x('Jajka'), 19); A.equal(x('Chleb'), 'Kończy się'); A(await p.isVisible('text=Zakupy z 18 grudnia'));
});
t('nowy przepis z nieznanym składnikiem, potem poprawka', async (u) => {
  const p = await telefon(u); await p.idz('przepisy'); await p.click('[aria-label="Dodaj przepis"]'); await p.fill('#e-n', 'Zupa <b>krem</b> 100%'); await p.click('.ed .chip:has-text("Obiad")');
  await p.fill('#e-sk-0-p', 'dynia'); await p.fill('#e-sk-0-il', '1,5'); await p.selectOption('#e-sk-0-j', 'szt.'); await p.click('text=+ Dodaj składnik'); await p.fill('#e-sk-1-p', 'masło'); await p.fill('#e-sk-1-il', '20'); await p.zrzut('edycja');
  await p.click('text=Zapisz przepis'); A.equal(await p.inputValue('#p-n'), 'Dynia'); await p.click('.pan form .g'); A.equal(await p.inputValue('#e-n'), 'Zupa <b>krem</b> 100%'); await p.click('text=Zapisz przepis'); await p.wyslane();
  let s = await p.stan(); const n = 'Zupa <b>krem</b> 100%'; A.deepEqual(s.skladniki[n].map((x) => [x.p, x.il, x.j]), [['Dynia', 1.5, 'szt.'], ['Masło', 20, 'g']]);
  await p.click('.danie:has-text("krem")'); A.equal(await p.textContent('.nakladka h1'), n); await p.click('[aria-label="Popraw przepis"]'); await p.click('[aria-label="Usuń składnik 1"]'); await p.fill('#e-r-dni', '2'); await p.click('text=Zapisz przepis'); await p.wyslane();
  s = await p.stan(); A.equal(s.skladniki[n].length, 1); A.equal(s.przepisy.find((r) => r.n === n).dni, 2); A.equal(await p.textContent('.nakladka h1'), n);
});
t('notatka po posiłku trafia do przepisu', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 's', 'Owsianka'); await p.idz(''); await p.click('.pt'); await p.click('text=Popraw zużycie'); await p.fill('#notatka', 'Mniej cynamonu'); await p.evaluate(() => rysuj()); await p.zrzut('po'); await p.click('text=Gotowe'); await p.wyslane();
  await p.idz('przepis/Owsianka'); A.match(await p.textContent('.zolta'), /Mniej cynamonu/);
});
t('lista po sklepowemu i kropki zgodne ze znaczkiem', async (u) => {
  const p = await telefon(u); await p.zaplanuj(D, 'k', 'Kanapki'); await p.idz('zakupy'); await p.zrzut('zakupy'); A.equal(await p.textContent('.poz:has-text("Chleb") .il'), '1 szt.'); A.match(await p.textContent('.poz:has-text("Chleb") small'), /6 kromek/);
  await p.evaluate(() => rob({ t: 'stan', p: 'Jajka', v: 6 }, { t: 'stan', p: 'Pomidory', v: 'Nie ma' }, { t: 'stan', p: 'Passata', v: 2 }));
  await p.idz('przepis/Szakszuka'); A.match(await p.textContent('.lista'), /macie zamiennik: passata/); await p.idz('przepisy'); await p.zrzut('przepisy'); A.equal(await p.textContent('.danie:has-text("Szakszuka") .zn'), 'Macie wszystko');
});
t('wszystkie ekrany mieszczą się na wąskim telefonie', async (u) => {
  const p = await telefon(u); await p.setViewportSize({ width: 340, height: 700 }); await p.zaplanuj(D, 'o', 'Schabowe');
  for (const h of ['', 'tydzien', 'zakupy', 'przepisy', 'inwentarz', 'ustawienia', 'edycja', 'przepis/Szakszuka', 'miejsce/Blat', 'po/' + encodeURIComponent(D + '|o'), 'planuj/' + encodeURIComponent(D + '/o'), '%zly']) { await p.idz(h); A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'za szeroki: ' + h); }
});
t('stary skrypt w arkuszu: podstawy działają, nowości mówią dlaczego nie', async () => {
  const p = await telefon(await serwer(8190, { STARY: 1 })); await p.zaplanuj(D, 's', 'Owsianka'); A.equal(await p.locator('#dymek button').count(), 0); await p.idz('ustawienia'); await p.zrzut('stary'); A(await p.isVisible('text=stara wersja skryptu'));
  await p.idz('przepisy'); await p.click('[aria-label="Dodaj przepis"]'); A.match(await p.dymek(), /nowego skryptu/);
});
t('bez zasięgu aplikacja się otwiera, a zmiany dochodzą później', async (u) => {
  const p = await telefon(u, 'allow'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.nav');
  await p.zaplanuj(D, 's', 'Owsianka'); await p.waitForSelector('text=Bez zasięgu'); A.equal(await p.evaluate(() => D.ops.length), 1); await p.context().setOffline(false); await p.wyslane(); A.equal((await p.stan()).plan[D + '|s'].p, 'Owsianka');
});
t('ruch tylko przy prawdziwej zmianie, nie po synchronizacji', async (u) => {
  const p = await telefon(u), ruch = () => p.evaluate(() => { rysuj(); return document.getAnimations().filter((x) => x.animationName).length; });
  const po = (f) => p.evaluate((k) => { eval(k); return document.getAnimations().map((x) => x.animationName).filter(Boolean).sort(); }, f);
  await p.zaplanuj(D, 's', 'Owsianka'); await p.idz('dzien/' + D); A.equal(await ruch(), 0);
  A((await po(`A.dzien('${D1}')`)).includes('zprawej')); A.equal(await ruch(), 0); A((await po(`A.dzien('${D}')`)).includes('zlewej'));
  await p.idz('zakupy'); A.equal(await ruch(), 0); A.deepEqual(await po("A.mam('Mleko')"), ['odbij', 'zgas']); A.equal(await ruch(), 0); A.deepEqual(await po("A.mam('Mleko')"), []);
  await po("A.mam('Mleko')"); A.deepEqual(await po('A.koniec()'), ['pojaw', 'wjedz']); A.equal(await ruch(), 0); await p.click('.pan [data-a="zamknij"]');
  await p.emulateMedia({ reducedMotion: 'reduce' }); A.deepEqual(await po('A.koniec()'), []);
});
(async () => {
  b = await chromium.launch(); let zle = 0;
  const kolej = testy.map((x, i) => [...x, i]);
  await Promise.all([1, 2, 3, 4].map(async () => { for (let x; (x = kolej.shift()); ) { try { await x[1](await serwer(8200 + x[2])); console.log('ok', x[0]); } catch (e) { zle++; console.log('ŹLE', x[0], '\n  ', e.message.split('\n').slice(0, 7).join('\n   ')); } } }));
  await b.close(); serwery.forEach((s) => s.kill());
  if (bledyStrony.length) { zle++; console.log('Błędy na stronie:', bledyStrony); }
  console.log(zle ? 'Nieudane: ' + zle : testy.length + ' testów ekranów przeszło'); process.exit(zle ? 1 : 0);
})();
