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
