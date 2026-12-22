// PLANER POSIŁKÓW: łącznik aplikacji z arkuszem.
// Po wklejeniu: zapisz, odśwież arkusz i wybierz w menu Planer > 1. Przygotuj arkusz.

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Planer')
    .addItem('1. Przygotuj arkusz', 'przygotuj')
    .addItem('2. Pokaż kod połączenia', 'pokazKod')
    .addSeparator()
    .addItem('Zmień klucz (odłącza telefony)', 'zmienKlucz')
    .addToUi();
}
function wlasciwosci_() { return PropertiesService.getScriptProperties(); }
function nowyKlucz_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

function przygotuj() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('Europe/Warsaw');
  zakladka_(ss, 'Plan', ['Klucz', 'Przepis', 'Gotowane', 'Zrobione', 'Zużyto', 'Poprzednio']);
  zakladka_(ss, 'Lista', ['Produkt', 'Na zapas', 'Mam w koszyku']);
  var u = zakladka_(ss, 'Ustawienia', ['Nazwa', 'Wartość']);
  if (u.getLastRow() < 2) u.getRange(2, 1, 2, 2).setValues([['start', 'sob'], ['posilki', 'sok']]);
  if (!wlasciwosci_().getProperty('KLUCZ')) wlasciwosci_().setProperty('KLUCZ', nowyKlucz_());
  wlasciwosci_().setProperty('ARKUSZ', ss.getId());
  SpreadsheetApp.getUi().alert('Gotowe. Teraz wdróż skrypt jako aplikację internetową, a potem wybierz Planer > 2. Pokaż kod połączenia.');
}
function zakladka_(ss, nazwa, naglowki) {
  var s = ss.getSheetByName(nazwa);
  if (s) return s;
  s = ss.insertSheet(nazwa, ss.getSheets().length);
  s.getRange(1, 1, s.getMaxRows(), naglowki.length).setNumberFormat('@').setFontFamily('Arial').setFontSize(10);
  s.getRange(1, 1, 1, naglowki.length).setValues([naglowki]).setFontWeight('bold').setBackground('#4B3047').setFontColor('#FFFFFF');
  s.setFrozenRows(1);
  return s;
}
function pokazKod() {
  var ui = SpreadsheetApp.getUi(), w = wlasciwosci_();
  if (!w.getProperty('KLUCZ')) { ui.alert('Najpierw wybierz Planer > 1. Przygotuj arkusz.'); return; }
  var adres = w.getProperty('ADRES') || '';
  var o = ui.prompt('Adres aplikacji internetowej', adres ? 'Zapisany adres:\n' + adres + '\n\nZostaw pole puste, jeśli się nie zmienił.' : 'Wklej adres z okna wdrożenia. Kończy się na /exec.', ui.ButtonSet.OK_CANCEL);
  if (o.getSelectedButton() !== ui.Button.OK) return;
  var t = o.getResponseText().trim();
  if (t) adres = t;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(adres)) { ui.alert('To nie wygląda na adres wdrożenia. Powinien zaczynać się od https://script.google.com/macros/s/ i kończyć na /exec.'); return; }
  w.setProperty('ADRES', adres);
  var kod = 'PL1.' + Utilities.base64EncodeWebSafe(JSON.stringify({ u: adres, k: w.getProperty('KLUCZ') })).replace(/=+$/, '');
  var h = HtmlService.createHtmlOutput('<p style="font:14px Arial">Skopiuj całość i wklej w aplikacji na każdym telefonie. Traktuj ten kod jak hasło.</p><textarea readonly onclick="this.select()" style="width:100%;height:130px;font:12px monospace">' + kod + '</textarea>').setWidth(460).setHeight(230);
  ui.showModalDialog(h, 'Kod połączenia');
}
function zmienKlucz() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Odłączyć wszystkie telefony?', 'Trzeba będzie wkleić w nich nowy kod połączenia.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  wlasciwosci_().setProperty('KLUCZ', nowyKlucz_());
  ui.alert('Klucz zmieniony. Nowy kod znajdziesz w Planer > 2. Pokaż kod połączenia.');
}

function doGet() { return ContentService.createTextOutput('Planer działa. Wklej kod połączenia w aplikacji.'); }
function doPost(e) {
  var odp;
  try {
    var z = JSON.parse(e.postData.contents), k = wlasciwosci_().getProperty('KLUCZ');
    if (!k || z.klucz !== k) odp = { ok: false, blad: 'klucz' };
    else {
      var lock = LockService.getScriptLock();
      lock.waitLock(25000);
      try { odp = { ok: true, stan: wykonaj_(z.ops || []) }; } finally { lock.releaseLock(); }
    }
  } catch (b) { odp = { ok: false, blad: String(b && b.message || b) }; }
  return ContentService.createTextOutput(JSON.stringify(odp)).setMimeType(ContentService.MimeType.JSON);
}
function wykonaj_(ops) {
  var ss = SpreadsheetApp.openById(wlasciwosci_().getProperty('ARKUSZ'));
  var st = wczytaj_(ss), znane = JSON.parse(wlasciwosci_().getProperty('OPS') || '[]');
  var nowe = ops.filter(function (o) { return o && o.id && znane.indexOf(o.id) < 0; });
  if (nowe.length) {
    var przed = kopia(st);
    nowe.forEach(function (o) { zastosuj(st, o); });
    zapisz_(ss, przed, st);
    SpreadsheetApp.flush();
    wlasciwosci_().setProperty('OPS', JSON.stringify(znane.concat(nowe.map(function (o) { return o.id; })).slice(-300)));
  }
  return st;
}

function wiersze_(ss, nazwa, kolumn) {
  var s = ss.getSheetByName(nazwa);
  if (!s) throw new Error('Brakuje zakładki ' + nazwa + '. Wybierz Planer > 1. Przygotuj arkusz.');
  var n = s.getLastRow();
  return n < 2 ? [] : s.getRange(2, 1, n - 1, kolumn).getValues();
}
function tekst_(x) { return x === null || x === undefined ? '' : String(x).trim(); }
function liczba_(x) { var n = typeof x === 'number' ? x : parseFloat(String(x).replace(',', '.')); return isNaN(n) ? 0 : n; }
function data_(ss, x) { return x instanceof Date ? Utilities.formatDate(x, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd') : tekst_(x); }
function stan_(x) {
  if (typeof x === 'number') return x;
  var t = tekst_(x);
  return /^\d+([.,]\d+)?$/.test(t) ? liczba_(t) : t;
}
// "500 g" na [500, 'g']
function opakowanie_(x) { var m = /^([\d.,]+)\s*(\S+)$/.exec(tekst_(x)); return m ? baza(liczba_(m[1]), m[2]) : null; }
function wczytaj_(ss) {
  var st = { produkty: [], przepisy: [], skladniki: {}, plan: {}, zapas: {}, mam: {}, dzialy: [], miejsca: [], ust: { start: 'sob', posilki: 'sok', porcje: 3 } };
  wiersze_(ss, 'Produkty', 12).forEach(function (r) {
    if (tekst_(r[0])) st.produkty.push({ n: tekst_(r[0]), dzial: tekst_(r[1]) || 'Inne', miejsce: tekst_(r[2]), licz: tekst_(r[3]) || 'stan', j: tekst_(r[4]) || 'szt.', pilnuj: tekst_(r[5]) !== 'nie', stan: stan_(r[6]), op: opakowanie_(r[11]) });
  });
  wiersze_(ss, 'Przepisy', 16).forEach(function (r) {
    if (!tekst_(r[0])) return;
    var m = '', t = tekst_(r[1]).toLowerCase();
    if (t.indexOf('śniadanie') >= 0) m += 's';
    if (t.indexOf('obiad') >= 0) m += 'o';
    if (t.indexOf('kolacja') >= 0) m += 'k';
    st.przepisy.push({ n: tekst_(r[0]), m: m, rodzaj: tekst_(r[2]), glowny: tekst_(r[3]), czas: liczba_(r[4]), porcje: liczba_(r[5]) || 3, status: tekst_(r[6]), zrodlo: tekst_(r[7]), opis: tekst_(r[8]), dziecko: tekst_(r[9]), nasze: tekst_(r[10]), razy: liczba_(r[11]), ostatnio: data_(ss, r[12]), przelicz: tekst_(r[13]) !== 'nie', dni: liczba_(r[14]), ratuje: tekst_(r[15]) });
  });
  wiersze_(ss, 'Składniki', 8).forEach(function (r) {
    var n = tekst_(r[0]);
    if (!n || !tekst_(r[1])) return;
    (st.skladniki[n] = st.skladniki[n] || []).push({ p: tekst_(r[1]), il: liczba_(r[2]), j: tekst_(r[3]), kon: tekst_(r[4]) !== 'nie', zam: tekst_(r[7]) });
  });
  wiersze_(ss, 'Listy', 4).forEach(function (r, i) {
    if (tekst_(r[0])) st.dzialy.push(tekst_(r[0]));
    if (tekst_(r[1])) st.miejsca.push(tekst_(r[1]));
    if (i === 0 && liczba_(r[3]) > 0) st.ust.porcje = liczba_(r[3]);
  });
  wiersze_(ss, 'Plan', 6).forEach(function (r) {
    if (!/^\d{4}-\d\d-\d\d\|[sok]$/.test(tekst_(r[0]))) return;
    var u = {};
    try { u = JSON.parse(tekst_(r[4]) || '{}'); } catch (e) {}
    var w = { p: tekst_(r[1]), z: tekst_(r[2]), ok: tekst_(r[3]) === 'tak', u: u };
    if (w.ok && !w.z) w.o = tekst_(r[5]);
    st.plan[tekst_(r[0])] = w;
  });
  wiersze_(ss, 'Lista', 3).forEach(function (r) {
    if (!tekst_(r[0])) return;
    if (liczba_(r[1]) > 0) st.zapas[tekst_(r[0])] = liczba_(r[1]);
    if (tekst_(r[2]) === 'tak') st.mam[tekst_(r[0])] = true;
  });
  wiersze_(ss, 'Ustawienia', 2).forEach(function (r) { if (tekst_(r[0])) st.ust[tekst_(r[0])] = tekst_(r[1]); });
  return st;
}
// Tekst z telefonu nie może zadziałać w arkuszu jako formuła
function bezpieczny_(x) { return typeof x === 'string' && /^[=+\-@]/.test(x) ? "'" + x : x; }
function numeryWierszy_(ss, nazwa) {
  var w = {};
  wiersze_(ss, nazwa, 1).forEach(function (r, i) { if (tekst_(r[0]) && !w[tekst_(r[0])]) w[tekst_(r[0])] = i + 2; });
  return w;
}
function zapisz_(ss, a, b) {
  var s, nr;
  if (JSON.stringify(a.produkty) !== JSON.stringify(b.produkty)) {
    s = ss.getSheetByName('Produkty'); nr = numeryWierszy_(ss, 'Produkty');
    var stare = {}; a.produkty.forEach(function (p) { stare[p.n] = p; });
    b.produkty.forEach(function (p) {
      var o = stare[p.n];
      if (o) {
        if (o.stan !== p.stan) s.getRange(nr[p.n], 7).setValue(bezpieczny_(p.stan));
        if (o.miejsce !== p.miejsce) s.getRange(nr[p.n], 3).setValue(bezpieczny_(p.miejsce));
        return;
      }
      var ost = Math.max.apply(null, Object.keys(nr).map(function (k) { return nr[k]; })), n = ost + 1;
      if (n > s.getMaxRows()) s.insertRowAfter(s.getMaxRows());
      s.getRange(ost, 1, 1, 11).copyTo(s.getRange(n, 1, 1, 11));
      s.getRange(n, 1, 1, 7).setValues([[p.n, p.dzial, p.miejsce, p.licz, p.j, p.pilnuj ? 'tak' : 'nie', p.stan].map(bezpieczny_)]);
      s.getRange(n, 11).setValue('');
      nr[p.n] = n;
    });
  }
  if (JSON.stringify(a.przepisy) !== JSON.stringify(b.przepisy)) {
    s = ss.getSheetByName('Przepisy'); nr = numeryWierszy_(ss, 'Przepisy');
    b.przepisy.forEach(function (p, i) {
      var o = a.przepisy[i];
      if (o.status !== p.status) s.getRange(nr[p.n], 7).setValue(p.status);
      if (o.razy !== p.razy) s.getRange(nr[p.n], 12).setValue(p.razy);
      if (o.ostatnio !== p.ostatnio) s.getRange(nr[p.n], 13).setValue(p.ostatnio);
    });
  }
  if (JSON.stringify(a.plan) !== JSON.stringify(b.plan)) calosc_(ss, 'Plan', 6, Object.keys(b.plan).sort().map(function (k) {
    var w = b.plan[k]; return [k, w.p, w.z, w.ok ? 'tak' : '', w.u && Object.keys(w.u).length ? JSON.stringify(w.u) : '', w.o || ''];
  }));
  if (JSON.stringify([a.zapas, a.mam]) !== JSON.stringify([b.zapas, b.mam])) {
    var n = {}; Object.keys(b.zapas).concat(Object.keys(b.mam)).forEach(function (k) { n[k] = 1; });
    calosc_(ss, 'Lista', 3, Object.keys(n).sort().map(function (k) { return [k, b.zapas[k] ? String(b.zapas[k]) : '', b.mam[k] ? 'tak' : '']; }));
  }
  if (JSON.stringify(a.ust) !== JSON.stringify(b.ust)) {
    if (a.ust.porcje !== b.ust.porcje) ss.getSheetByName('Listy').getRange(2, 4).setValue(b.ust.porcje);
    calosc_(ss, 'Ustawienia', 2, Object.keys(b.ust).filter(function (k) { return k !== 'porcje'; }).map(function (k) { return [k, String(b.ust[k])]; }));
  }
}
function calosc_(ss, nazwa, kolumn, dane) {
  var s = ss.getSheetByName(nazwa), n = s.getLastRow();
  if (n > 1) s.getRange(2, 1, n - 1, kolumn).clearContent();
  if (!dane.length) return;
  if (dane.length + 1 > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), dane.length + 1 - s.getMaxRows());
  s.getRange(2, 1, dane.length, kolumn).setNumberFormat('@').setValues(dane.map(function (r) { return r.map(bezpieczny_); }));
}

// ===== wspólna logika, ta sama co w telefonie =====
// Wspólna logika planera. Ten sam plik działa w telefonie i w skrypcie arkusza.
var POSILKI = ['s', 'o', 'k'];
var SPIZARNIA = ['Sypkie', 'Oleje i przyprawy'];

function kopia(x) { return JSON.parse(JSON.stringify(x)); }
function zaokr(x) { return Math.round(x * 1000) / 1000; }
function dzienPlus(d, n) {
  var p = d.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return t.toISOString().slice(0, 10);
}
function roznicaDni(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function klucz(d, m) { return d + '|' + m; }
function dzienZ(k) { return k.split('|')[0]; }
function posilekZ(k) { return k.split('|')[1]; }

// [ilość, jednostka] sprowadzone do g, ml albo jednostki bez zmian
function baza(il, j) {
  if (j === 'kg') return [il * 1000, 'g'];
  if (j === 'l') return [il * 1000, 'ml'];
  return [il, j];
}
function zBazy(il, j) {
  if (j === 'kg' || j === 'l') return il / 1000;
  return il;
}
// Ilość z przepisu wyrażona w jednostce, w której liczymy produkt w domu. null, gdy nie da się przeliczyć.
// pr.op to zawartość jednej sztuki lub opakowania, np. [500, 'g'].
function wDomowej(il, j, pr) {
  var a = baza(1, pr.j), b = baza(il, j);
  if (a[1] === b[1]) return b[0] / a[0];
  if (pr.op && pr.op[1] === b[1] && pr.op[0] > 0) return b[0] / pr.op[0];
  return null;
}
function produkt(st, n) {
  for (var i = 0; i < st.produkty.length; i++) if (st.produkty[i].n === n) return st.produkty[i];
  return null;
}
function przepis(st, n) {
  for (var i = 0; i < st.przepisy.length; i++) if (st.przepisy[i].n === n) return st.przepisy[i];
  return null;
}

// 't' starczy, 'n' brakuje, '?' nie wiadomo
function czyStarczy(pr, il, j) {
  if (!pr || pr.stan === '' || pr.stan === null || pr.stan === undefined) return '?';
  if (typeof pr.stan === 'number') {
    if (pr.stan <= 0) return 'n';
    var tyle = wDomowej(il, j, pr);
    return tyle === null || pr.stan + 0.03 >= tyle ? 't' : 'n';
  }
  return pr.stan === 'Nie ma' ? 'n' : 't';
}
function skala(st, r) {
  return r && r.przelicz !== false && r.porcje > 0 ? st.ust.porcje / r.porcje : 1;
}
// Składniki dania po przeliczeniu porcji. Gdy brakuje głównego, a jest zamiennik, bierzemy zamiennik.
function skladnikiNa(st, nazwa, razy) {
  var r = przepis(st, nazwa), sk = skala(st, r) * (razy || 1);
  return (st.skladniki[nazwa] || []).map(function (s) {
    var il = zaokr(s.il * sk), p = s.p, stan = czyStarczy(produkt(st, p), il, s.j), za = '';
    if (stan !== 't' && s.zam) {
      var z = czyStarczy(produkt(st, s.zam), il, s.j);
      if (z === 't') { za = p; p = s.zam; stan = 't'; }
    }
    return { p: p, zamiast: za, il: il, j: s.j, kon: s.kon, stan: stan };
  });
}
function braki(st, nazwa) {
  var w = { brak: 0, niewiem: 0 };
  skladnikiNa(st, nazwa, 1).forEach(function (s) {
    if (!s.kon) return;
    if (s.stan === 'n') w.brak++;
    if (s.stan === '?') w.niewiem++;
  });
  return w;
}
// Klucze posiłków, które jedzą z tego gotowania
function porcjeZ(st, k) {
  return Object.keys(st.plan).filter(function (x) { return st.plan[x].z === k; });
}

function lista(st, dzis) {
  var potrzeba = {}, dla = {}, dni = [];
  Object.keys(st.plan).sort().forEach(function (k) {
    var w = st.plan[k];
    if (dzienZ(k) < dzis || w.ok || !w.p || w.z || !przepis(st, w.p)) return;
    dni.push(dzienZ(k));
    var razy = 1 + porcjeZ(st, k).length;
    porcjeZ(st, k).forEach(function (x) { dni.push(dzienZ(x)); });
    skladnikiNa(st, w.p, razy).forEach(function (s) {
      if (!s.kon) return;
      var pr = produkt(st, s.p), wd = pr && pr.op ? wDomowej(s.il, s.j, pr) : null;
      var b = wd === null ? baza(s.il, s.j) : baza(wd, pr.j);
      potrzeba[s.p] = potrzeba[s.p] || {};
      potrzeba[s.p][b[1]] = (potrzeba[s.p][b[1]] || 0) + b[0];
      dla[s.p] = dla[s.p] || [];
      var op = w.p + (razy > 1 ? ' na ' + razy + ' dni' : '');
      if (dla[s.p].indexOf(op) < 0) dla[s.p].push(op);
    });
  });
  var kup = {}, sprawdz = [];
  Object.keys(potrzeba).forEach(function (n) {
    var pr = produkt(st, n), stan = pr ? pr.stan : '', il = potrzeba[n];
    if (stan === 'Jest') return;
    if ((stan === '' || stan === null) && pr && SPIZARNIA.indexOf(pr.dzial) >= 0 && !st.zapas[n]) { sprawdz.push({ p: n, dla: dla[n] }); return; }
    if (typeof stan === 'number' && stan > 0) {
      var ma = baza(stan, pr.j), reszta = {}, inne = true;
      Object.keys(il).forEach(function (j) {
        if (j === ma[1]) { inne = false; if (il[j] - ma[0] > 0.03) reszta[j] = il[j] - ma[0]; }
      });
      if (inne || !Object.keys(reszta).length) return;
      il = reszta;
    }
    kup[n] = { p: n, il: il, dla: dla[n].slice() };
  });
  Object.keys(st.zapas).forEach(function (n) {
    var pr = produkt(st, n), b = baza(st.zapas[n], pr ? pr.j : 'szt.');
    if (!kup[n]) kup[n] = { p: n, il: {}, dla: [] };
    // Przy „Jest / Nie ma” wystarczy ilość z przepisów, sztuk na zapas nie doliczamy
    if (!Object.keys(kup[n].il).length || (pr && pr.licz === 'sztuki') || kup[n].il[b[1]]) kup[n].il[b[1]] = (kup[n].il[b[1]] || 0) + b[0];
    kup[n].zapas = st.zapas[n];
    kup[n].dla.push('na zapas');
  });
  var poz = Object.keys(kup).map(function (n) {
    var pr = produkt(st, n);
    kup[n].dzial = pr ? pr.dzial : 'Inne';
    kup[n].ok = !!st.mam[n];
    return kup[n];
  });
  var konczy = st.produkty.filter(function (p) {
    return p.pilnuj && !kup[p.n] && (p.stan === 'Kończy się' || p.stan === 'Nie ma' || p.stan === 0);
  }).map(function (p) { return p.n; });
  dni.sort();
  return { poz: poz, sprawdz: sprawdz, konczy: konczy, od: dni[0] || '', do: dni[dni.length - 1] || '' };
}
// Ile dopisać do zapasów po zakupie jednej pozycji z listy
function doDodania(st, x) {
  var pr = produkt(st, x.p);
  if (!pr || pr.licz !== 'sztuki') return null;
  var b = baza(1, pr.j)[1], il = x.il[b];
  if (il) return Math.max(1, Math.ceil(zBazy(il, pr.j) - 0.02));
  return Math.max(1, x.zapas || 1);
}

function zmienStan(st, n, ile) {
  var pr = produkt(st, n);
  if (pr && typeof pr.stan === 'number') pr.stan = Math.max(0, zaokr(pr.stan + ile));
}

// Jedna zmiana. Zwraca ten sam obiekt stanu, już zmieniony.
function zastosuj(st, op) {
  var w, r, pr;
  if (op.t === 'plan') {
    porcjeZ(st, op.k).forEach(function (x) { if (!st.plan[x].ok) delete st.plan[x]; });
    if (op.p === null) { delete st.plan[op.k]; return st; }
    st.plan[op.k] = { p: op.p, z: '', ok: false, u: {} };
    (op.p ? op.na || [] : []).forEach(function (d) {
      var x = klucz(d, posilekZ(op.k));
      if (x === op.k || (st.plan[x] && st.plan[x].ok)) return;
      porcjeZ(st, x).forEach(function (y) { if (!st.plan[y].ok) delete st.plan[y]; });
      st.plan[x] = { p: op.p, z: op.k, ok: false, u: {} };
    });
  } else if (op.t === 'reszta') {
    w = st.plan[op.k];
    if (!w || !w.p) return st;
    var x = klucz(op.d, op.m || posilekZ(op.k));
    if (op.ok) { if (x !== op.k && !(st.plan[x] && st.plan[x].ok)) st.plan[x] = { p: w.p, z: op.k, ok: false, u: {} }; }
    else if (st.plan[x] && st.plan[x].z === op.k) delete st.plan[x];
  } else if (op.t === 'zrob') {
    w = st.plan[op.k];
    if (!w || !w.p || !!w.ok === !!op.ok) return st;
    r = przepis(st, w.p);
    if (op.ok) {
      w.ok = true; w.u = {};
      if (!w.z) {
        if (r) { w.o = r.ostatnio || ''; r.razy = (r.razy || 0) + 1; if (dzienZ(op.k) > (r.ostatnio || '')) r.ostatnio = dzienZ(op.k); }
        skladnikiNa(st, w.p, 1 + porcjeZ(st, op.k).length).forEach(function (s) {
          pr = produkt(st, s.p);
          if (!s.kon || !pr || typeof pr.stan !== 'number') return;
          var tyle = wDomowej(s.il, s.j, pr);
          if (tyle === null) return;
          var ile = Math.min(pr.stan, zaokr(tyle));
          if (pr.stan - ile <= 0.02) ile = pr.stan;
          if (ile > 0) { pr.stan = zaokr(pr.stan - ile); w.u[s.p] = zaokr((w.u[s.p] || 0) + ile); }
        });
      }
    } else {
      w.ok = false;
      if (!w.z) {
        if (r) { r.razy = Math.max(0, (r.razy || 0) - 1); if (w.o !== undefined) r.ostatnio = w.o; }
        Object.keys(w.u || {}).forEach(function (n) { zmienStan(st, n, w.u[n]); });
      }
      w.u = {}; delete w.o;
    }
  } else if (op.t === 'stan') {
    pr = produkt(st, op.p); if (pr) pr.stan = op.v;
  } else if (op.t === 'produkt') {
    if (!produkt(st, op.n)) st.produkty.push({ n: op.n, dzial: op.dzial, miejsce: op.miejsce, licz: op.licz, j: op.j, pilnuj: true, stan: op.stan === undefined ? '' : op.stan });
  } else if (op.t === 'miejsce') {
    pr = produkt(st, op.p); if (pr) pr.miejsce = op.v;
  } else if (op.t === 'zapas') {
    if (op.n > 0) st.zapas[op.p] = op.n; else { delete st.zapas[op.p]; }
  } else if (op.t === 'mam') {
    if (op.ok) st.mam[op.p] = true; else delete st.mam[op.p];
  } else if (op.t === 'koniec') {
    op.rzeczy.forEach(function (x) {
      pr = produkt(st, x.p);
      if (pr) pr.stan = x.n === null ? 'Jest' : zaokr((typeof pr.stan === 'number' ? pr.stan : 0) + x.n);
      delete st.mam[x.p]; delete st.zapas[x.p];
    });
  } else if (op.t === 'przepis') {
    r = przepis(st, op.n);
    if (r) {
      r.status = op.zostaje ? 'potwierdzony' : 'usunięty';
      if (!op.zostaje) Object.keys(st.plan).forEach(function (k) { if (st.plan[k].p === op.n && !st.plan[k].ok) delete st.plan[k]; });
    }
  } else if (op.t === 'ust') {
    st.ust[op.k] = op.v;
  }
  return st;
}
function czyNowy(r) { return !!r && r.status.indexOf('potwierdzony') < 0 && r.status !== 'usunięty'; }
