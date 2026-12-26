// Błędy, które już raz się zdarzyły, i nowe funkcje. node testy/poprawki.test.js
const A = require('assert'), F = require('./falszywy-arkusz'), BAZA = JSON.stringify(require('./baza'));
const swiezy = () => { const f = F(JSON.parse(BAZA)); f.ctx.przygotuj(); return f; };
let id = 0, ile = 0;
const bledy = [];
const t = (n, f) => { ile++; try { f(); console.log('ok', n); } catch (e) { bledy.push(n); console.log('ŹLE', n, '\n  ', e.message.split('\n').slice(0, 6).join('\n   ')); } };
const D = '2026-12-26', D1 = '2026-12-27', D2 = '2026-12-28', TYDZ = '2027-01-02';
const surowo = (f, dz, ops) => f.post({ klucz: f.W.KLUCZ, ops: ops.map((o) => ({ id: 'i' + id++, dz, ...o })) });
const go = (f, ...ops) => { const r = surowo(f, D, ops); A(r.ok, r.blad); return r.stan; };
const pr = (s, n) => s.produkty.find((x) => x.n === n), rc = (s, n) => s.przepisy.find((x) => x.n === n);
const rowne = (a, b, m) => A.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const plan = (k, p, na = [], w = {}) => ({ t: 'plan', k, p, na, ...w });

t('stary ptaszek nie ukrywa produktu tydzień później', () => {
  const f = swiezy();
  go(f, plan(D + '|s', 'Owsianka'), { t: 'mam', p: 'Mleko', ok: true }, { t: 'zrob', k: D + '|s', ok: true });
  const r = surowo(f, TYDZ, [plan(TYDZ + '|s', 'Owsianka')]);
  A.equal(f.ctx.lista(r.stan, TYDZ).poz.find((x) => x.p === 'Mleko').ok, false);
});
t('ptaszek zostaje, dopóki produkt jest na liście', () => {
  const f = swiezy();
  const s = go(f, plan(D + '|s', 'Owsianka'), { t: 'mam', p: 'Mleko', ok: true }, plan(D1 + '|s', 'Kanapki'), { t: 'stan', p: 'Oliwa', v: 'Jest' });
  A.equal(s.mam.Mleko, true);
});
t('„Kupione” z dwóch telefonów liczy się raz', () => {
  const f = swiezy(), o = { t: 'koniec', rzeczy: [{ p: 'Pesto', n: 1 }] };
  go(f, plan(D + '|o', 'Makaron z pesto'), { t: 'mam', p: 'Pesto', ok: true }, o);
  A.equal(pr(go(f, o), 'Pesto').stan, 1);
});
t('awaria w trakcie zapisu nie kasuje planu', () => {
  const f = swiezy();
  go(f, plan(D + '|s', 'Owsianka'), plan(D1 + '|s', 'Owsianka'));
  const stary = f.S.Plan.getRange; let n = 0;
  f.S.Plan.getRange = (...a) => { const g = stary(...a), pisz = g.setValues; g.setValues = (v) => { if (++n > 1) throw new Error('Service timed out'); return pisz(v); }; g.clearContent = () => g.setValues(Array.from({ length: a[2] }, () => Array(a[3]).fill(''))); return g; };
  surowo(f, D, [plan(D1 + '|s', null)]); f.S.Plan.getRange = stary;
  A(go(f).plan[D + '|s']);
});
t('krótszy plan nie zostawia starych wierszy', () => {
  const f = swiezy();
  go(f, plan(D + '|s', 'Owsianka'), plan(D1 + '|s', 'Owsianka'), plan(D2 + '|s', 'Owsianka'));
  go(f, { t: 'plan', k: D + '|s', p: null }, { t: 'plan', k: D2 + '|s', p: null });
  rowne(Object.keys(go(f).plan), [D1 + '|s']);
});
t('wyłączony posiłek nie robi zakupów', () => {
  const f = swiezy(), s = go(f, plan(D + '|s', 'Owsianka'), { t: 'ust', k: 'posilki', v: 'ok' });
  A.equal(f.ctx.lista(s, D).poz.length, 0);
});
t('zapas obiecany innym daniom nie jest wolny', () => {
  const f = swiezy(), s = go(f, { t: 'stan', p: 'Jajka', v: 10 }, { t: 'stan', p: 'Passata', v: 5 }, plan(D + '|s', 'Jajecznica'));
  A.equal(f.ctx.braki(s, 'Szakszuka').brak, 0);
  A.equal(f.ctx.braki(f.ctx.poPlanie(s, D), 'Szakszuka').brak, 1);
  A.equal(f.ctx.braki(f.ctx.poPlanie(s, D, '', 'Jajecznica'), 'Jajecznica').brak, 0, 'danie nie konkuruje samo ze sobą');
  A.equal(f.ctx.braki(f.ctx.poPlanie(s, D, D + '|s'), 'Szakszuka').brak, 0, 'zamiana w tym samym miejscu');
  A.equal(pr(s, 'Jajka').stan, 10, 'stan bez zmian');
});
t('„Kończy się” widać osobno', () => {
  const f = swiezy(), s = go(f, { t: 'stan', p: 'Masło', v: 'Kończy się' });
  A.equal(f.ctx.konczySie(s, 'Jajecznica'), 1);
});
t('cofanie gotowania w dowolnej kolejności oddaje datę „Ostatnio”', () => {
  const zr = (k, ok) => ({ t: 'zrob', k: k + '|s', ok });
  const f = swiezy(), stara = rc(go(f), 'Jajecznica').ostatnio;
  let s = go(f, plan(D + '|s', 'Jajecznica'), plan(D1 + '|s', 'Jajecznica'), zr(D, true), zr(D1, true), zr(D, false));
  A.equal(rc(s, 'Jajecznica').ostatnio, D1);
  s = go(f, zr(D1, false)); A.equal(rc(s, 'Jajecznica').ostatnio, stara);
  s = go(f, zr(D1, true), zr(D, true), zr(D1, false)); A.equal(rc(s, 'Jajecznica').ostatnio, D);
  s = go(f, zr(D, false)); A.equal(rc(s, 'Jajecznica').ostatnio, stara); A.equal(rc(s, 'Jajecznica').razy, 9);
});
t('zjedzona porcja starego dania nie mnoży nowego', () => {
  const f = swiezy();
  const s = go(f, plan(D + '|o', 'Butter chicken', [D1]), { t: 'zrob', k: D1 + '|o', ok: true }, plan(D + '|o', 'Makaron z pesto'));
  A.equal(f.ctx.lista(s, D).poz.find((x) => x.p === 'Pesto').il['szt.'], 1);
});
t('lista mówi językiem sklepu', () => {
  const f = swiezy(), s = go(f, plan(D + '|k', 'Kanapki'), plan(D1 + '|k', 'Kanapki'), plan(D2 + '|k', 'Kanapki'), plan(D + '|o', 'Butter chicken', [D1]));
  const x = (n) => f.ctx.naPolke(s, f.ctx.lista(s, D).poz.find((y) => y.p === n));
  rowne(x('Chleb'), { il: { 'szt.': 2 }, drobne: { kromka: 18 } });
  rowne(x('Masło orzechowe').il, { 'szt.': 1 });
  rowne(x('Czosnek').il, { 'szt.': 1 });
});
t('przelicznik można poprawić w arkuszu', () => {
  const f = swiezy(); f.S.Przeliczniki.w.find((r) => r[0] === 'Chleb')[2] = 5;
  const s = go(f, plan(D + '|k', 'Kanapki'));
  rowne(f.ctx.naPolke(s, f.ctx.lista(s, D).poz.find((y) => y.p === 'Chleb')).il, { 'szt.': 2 });
});
t('do zapasów w kilogramach nie dopisuje całego kilo', () => {
  const f = swiezy(); f.S.Produkty.w.find((r) => r[0] === 'Filet z kurczaka')[3] = 'sztuki';
  const s = go(f, plan(D + '|o', 'Schabowe z kurczaka z batatami'));
  A.equal(f.ctx.doDodania(s, f.ctx.lista(s, D).poz.find((y) => y.p === 'Filet z kurczaka')), 0.4);
});
t('porcje dla jednego posiłku: goście', () => {
  const f = swiezy(); const il = (s) => f.ctx.lista(s, D).poz.find((x) => x.p === 'Bataty').il.g;
  A.equal(il(go(f, plan(D + '|o', 'Schabowe z kurczaka z batatami'))), 600);
  let s = go(f, { t: 'porcje', k: D + '|o', n: 6 }); A.equal(il(s), 1200);
  s = go(f); A.equal(s.plan[D + '|o'].n, 6, 'wraca z arkusza');
  s = go(f, { t: 'reszta', k: D + '|o', d: D1, ok: true }); A.equal(il(s), 2400);
  s = go(f, { t: 'porcje', k: D + '|o', n: 0 }); A.equal(s.plan[D + '|o'].n, undefined);
});
t('cofnij przywraca nadpisany plan i zapasy', () => {
  const f = swiezy(); let s = go(f, { t: 'stan', p: 'Jajka', v: 10 }, plan(D + '|o', 'Butter chicken', [D1]), plan(D2 + '|o', 'Pizza domowa'));
  const przed = f.ctx.kopia(s); s = go(f, plan(D + '|o', 'Makaron z pesto', [D2]));
  s = go(f, { t: 'cofnij', zm: f.ctx.roznica(przed, s) }); rowne(s.plan, przed.plan);
  const p2 = f.ctx.kopia(go(f, plan(D + '|s', 'Jajecznica'))); s = go(f, { t: 'zrob', k: D + '|s', ok: true });
  const zm = f.ctx.roznica(p2, s); go(f, { t: 'stan', p: 'Jajka', v: 7 }); s = go(f, { t: 'cofnij', zm });
  A.equal(pr(s, 'Jajka').stan, 13, 'dokupione w międzyczasie zostaje'); rowne(rc(s, 'Jajecznica'), rc(p2, 'Jajecznica'));
});
t('cofnij nie rusza tego, co ktoś zmienił później', () => {
  const f = swiezy(); let s = go(f); const przed = f.ctx.kopia(s); s = go(f, plan(D + '|o', 'Makaron z pesto'));
  const zm = f.ctx.roznica(przed, s); go(f, plan(D + '|o', 'Pizza domowa')); A.equal(go(f, { t: 'cofnij', zm }).plan[D + '|o'].p, 'Pizza domowa');
});
t('cofnięte „Kupione” zdejmuje z zapasów i oddaje ptaszki', () => {
  const f = swiezy(); let s = go(f, plan(D + '|o', 'Makaron z pesto'), { t: 'mam', p: 'Pesto', ok: true }); const przed = f.ctx.kopia(s);
  s = go(f, { t: 'koniec', rzeczy: [{ p: 'Pesto', n: 1 }] }); s = go(f, { t: 'cofnij', zm: f.ctx.roznica(przed, s) });
  A.equal(pr(s, 'Pesto').stan, ''); A.equal(s.mam.Pesto, true);
});
t('paragon: ostatni zakup produktu, bez śmieci, raz', () => {
  const f = swiezy(); let s = go(f), x = f.ctx.doSpisania(s, '2026-12-23');
  rowne(x, [{ d: '2026-12-21', poz: [{ p: 'Chleb', il: 1 }, { p: 'Jajka', il: 20 }] }, { d: '2026-12-18', poz: [{ p: 'Pesto', il: 1 }] }]);
  s = go(f, { t: 'paragon', d: '2026-12-21', rzeczy: [{ p: 'Jajka', v: 14 }, { p: 'Chleb', v: 'Kończy się' }] });
  A.equal(pr(s, 'Jajka').stan, 14); A.equal(pr(go(f), 'Chleb').stan, 'Kończy się'); rowne(f.ctx.doSpisania(go(f), '2026-12-23').map((y) => y.d), ['2026-12-18']);
  A.equal(f.ctx.doSpisania(s, '2027-02-01').length, 0, 'stare paragony nie wracają');
});
t('powtórz tydzień: tylko puste miejsca, porcje przesunięte', () => {
  const f = swiezy(); const s = go(f, plan(D + '|o', 'Butter chicken', [D1], { n: 5 }), plan(D2 + '|s', 'Owsianka'), plan('2027-01-04|s', 'Kanapki'));
  const ops = f.ctx.powtorz(s, D, TYDZ, D); rowne(ops, [{ t: 'plan', k: TYDZ + '|o', p: 'Butter chicken', na: ['2027-01-03'], n: 5 }]);
  const po = go(f, ...f.ctx.kopia(ops)); A.equal(po.plan['2027-01-03|o'].z, TYDZ + '|o'); A.equal(po.plan['2027-01-04|s'].p, 'Kanapki');
});
const PRZ = { m: 'ok', rodzaj: 'zupa', glowny: 'pomidory', czas: 40, porcje: 4, opis: '=zło', dziecko: '', dni: 2, przelicz: true, nasze: '' };
t('nowy przepis z telefonu', () => {
  const f = swiezy(); f.S.Składniki.w[1][5] = 'FORMUŁA';
  go(f, { t: 'zapiszprzepis', nowy: true, n: 'Pomidorowa', r: PRZ, sk: [{ p: 'Passata', il: 690, j: 'ml', kon: true, zam: 'Pomidory' }, { p: 'Ryż', il: 100, j: 'g', kon: false, zam: '' }] });
  const s = go(f), r = rc(s, 'Pomidorowa'); A.equal(r.m, 'ok'); A.equal(r.czas, 40); A.equal(r.dni, 2); A.equal(r.opis, '=zło'); A(f.ctx.czyNowy(r));
  rowne(s.skladniki.Pomidorowa, [{ p: 'Passata', il: 690, j: 'ml', kon: true, zam: 'Pomidory' }, { p: 'Ryż', il: 100, j: 'g', kon: false, zam: '' }]);
  A.equal(f.S.Składniki.w[1][5], 'FORMUŁA');
});
t('nowy przepis nie nadpisuje istniejącego', () => {
  const f = swiezy(); const s = go(f, { t: 'zapiszprzepis', nowy: true, n: 'Owsianka', r: PRZ, sk: [] }); A.equal(rc(s, 'Owsianka').rodzaj, 'na słodko'); A.equal(s.skladniki.Owsianka.length, 1);
});
t('edycja przepisu: mniej i więcej składników, reszta nietknięta, bez kasowania wierszy', () => {
  const f = swiezy(), przed = f.ctx.kopia(go(f)), wierszy = f.S.Składniki.w.length; f.S.Składniki.w[1][5] = 'FORMUŁA';
  const zap = (sk) => go(f, { t: 'zapiszprzepis', n: 'Butter chicken', r: { ...PRZ, m: 'o', czas: 33 }, sk }) && go(f), x = (p) => ({ p, il: 1, j: 'g', kon: true, zam: '' });
  let s = zap([x('Ryż')]); rowne(s.skladniki['Butter chicken'], [x('Ryż')]); A.equal(rc(s, 'Butter chicken').czas, 33); A.equal(rc(s, 'Butter chicken').status, 'z przepisu');
  const duzo = ['Ryż', 'Jajka', 'Masło', 'Oliwa', 'Pesto', 'Chleb', 'Bataty'].map(x); s = zap(duzo); rowne(s.skladniki['Butter chicken'], duzo);
  for (const n in przed.skladniki) if (n !== 'Butter chicken') rowne(s.skladniki[n], przed.skladniki[n], n);
  A.equal(f.S.Składniki.w[1][5], 'FORMUŁA'); A.equal(f.S.Składniki.w.length, wierszy + 2);
});
t('notatka po posiłku', () => { const f = swiezy(); go(f, { t: 'notatka', n: 'Owsianka', v: 'Mniej cynamonu.' }); A.equal(rc(go(f), 'Owsianka').nasze, 'Mniej cynamonu.'); });
t('stary arkusz bez nowych kolumn i zakładek dalej działa', () => {
  const f = swiezy(); delete f.S.Przeliczniki; delete f.S.Paragony; f.S.Plan.w[0].length = 6; const s = go(f, plan(D + '|k', 'Kanapki')); A.equal(s.plan[D + '|k'].p, 'Kanapki'); f.ctx.przygotuj(); A.equal(f.S.Plan.w[0][6], 'Porcje');
});
t('serwer podaje wersję', () => A(surowo(swiezy(), D, []).wersja >= 2));
console.log(ile - bledy.length + ' z ' + ile + ' testów przeszło'); if (bledy.length) process.exit(1);
