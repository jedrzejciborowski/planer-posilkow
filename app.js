(function () {
'use strict';
var MP = { s: ['Śniadanie', 'śniadanie'], o: ['Obiad', 'obiad'], k: ['Kolacja', 'kolację'] };
var KR = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
var PEL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
var ZD = ['z niedzieli', 'z poniedziałku', 'z wtorku', 'ze środy', 'z czwartku', 'z piątku', 'z soboty'];
var NAD = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
var MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
var KOLD = ['#35a3a3', '#d99a2b', '#e8785c', '#d9708f', '#4f97d6', '#b39c8c', '#28598a', '#8f74d6'];
var KOLM = [['#cdeceb', '#1a5f5f'], ['#d8e9f8', '#28598a'], ['#ffecc2', '#7c4a05'], ['#ffdccf', '#a33e26'], ['#eee2d8', '#6b4f3f'], ['#e6ddfa', '#5b3fa3'], ['#fbd9e3', '#94365a'], ['#d9ecd6', '#35633a']];
var IK = {
  kosz: '<path d="M4 10h16l-1.6 9H5.6zM8 10l3-6M16 10l-3-6M9.5 13v3M14.5 13v3"/>',
  kal: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7"/>',
  ksi: '<path d="M5 4h13v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M9 8h5"/>',
  dom: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
  ust: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  lewo: '<path d="M14.5 6l-6 6 6 6"/>', prawo: '<path d="M9.5 6l6 6-6 6"/>', ptak: '<path d="M4.5 12.8l4.8 4.8L19.5 7.2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  'Lodówka': '<path d="M6 3h12v18H6zM6 10h12M9 6v1.5M9 13v3"/>', 'Zamrażalnik': '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
  'Szafka cargo': '<path d="M7 3h10v18H7zM7 9h10M7 15h10"/>', 'Szafka nad blatem': '<path d="M3 5h18v12H3zM12 5v12M9.5 10v2M14.5 10v2"/>',
  'Blat': '<path d="M3 10h18M5 10v10M19 10v10M9 10V5h6v5"/>', 'Łazienka': '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0"/>',
  'Szafa gospodarcza': '<path d="M5 3h14v18H5zM12 3v18M9.5 11v2M14.5 11v2"/>', 'Lekarstwa': '<path d="M4 7h16v13H4zM9 7V4h6v3M12 10.5v6M9 13.5h6"/>'
};
function ik(n, s) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK[n] || IK['Szafka cargo']) + '</svg>'; }
function e(x) { return String(x === null || x === undefined ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function a(akcja, v, w) { return ' data-a="' + akcja + '"' + (v !== undefined ? ' data-v="' + e(v) + '"' : '') + (w !== undefined ? ' data-w="' + e(w) + '"' : ''); }
function on(x) { return x ? ' on' : ''; }
function maly(t) { return t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function foto(n) { return '<img alt="" loading="lazy" src="foto/' + maly(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.jpg">'; }
function lm(n, jeden, kilka, wiele) { var d = n % 10, s = n % 100; return n + ' ' + (n === 1 ? jeden : d >= 2 && d <= 4 && (s < 12 || s > 14) ? kilka : wiele); }
var ODM = { kromka: ['kromki', 'kromek'], 'łyżka': ['łyżki', 'łyżek'], 'łyżeczka': ['łyżeczki', 'łyżeczek'], 'ząbek': ['ząbki', 'ząbków', 'ząbka'], szczypta: ['szczypty', 'szczypt'], 'garść': ['garście', 'garści', 'garści'], plaster: ['plastry', 'plastrów', 'plastra'], 'gałązka': ['gałązki', 'gałązek'], szklanka: ['szklanki', 'szklanek'], 'pęczek': ['pęczki', 'pęczków', 'pęczka'], 'łodyga': ['łodygi', 'łodyg'], 'główka': ['główki', 'główek'] };
function zj(v, j) { var o = ODM[j], r = Math.round(v * 100) / 100; if (!o || r === 1) return li(v) + ' ' + j; if (r % 1) return li(v) + ' ' + (o[2] || o[0]); return lm(r, j, o[0], o[1]); }
function li(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }

// ---------- dane ----------
var D = { u: '', k: '', st: null, ops: [], kiedy: 0 };
try { D = Object.assign(D, JSON.parse(localStorage.getItem('planer') || '{}')); } catch (x) {}
var siec = '', trwa = false, budzik = 0;
var U = { panel: null, szuk: '', post: '', sort: 'razy', fil: { rodzaj: [], glowny: [], szybko: [] }, nowe: '', na: [], spis: false, por: 0, kod: '', ile: {} };
function zapamietaj() { try { localStorage.setItem('planer', JSON.stringify(D)); } catch (x) { dymek('Telefon nie zapisał zmian. Sprawdź wolne miejsce.'); } }
function dzis() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())).toISOString().slice(0, 10); }
function dt(d) { return new Date(Date.parse(d)).getUTCDay(); }
function dz(d) { return PEL[dt(d)] + ' ' + (+d.slice(8)) + ' ' + MIES[+d.slice(5, 7) - 1]; }
function duza(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function zakres(x, y) { return x === y ? (+x.slice(8)) + ' ' + MIES[+x.slice(5, 7) - 1] : x.slice(5, 7) === y.slice(5, 7) ? (+x.slice(8)) + '–' + (+y.slice(8)) + ' ' + MIES[+y.slice(5, 7) - 1] : (+x.slice(8)) + ' ' + MIES[+x.slice(5, 7) - 1] + ' – ' + (+y.slice(8)) + ' ' + MIES[+y.slice(5, 7) - 1]; }
function poczatek(d) { var s = { pt: 5, sob: 6, pon: 1 }[D.st.ust.start]; if (s === undefined) s = 6; return dzienPlus(d, -((dt(d) - s + 7) % 7)); }
function tydzien(d) { var p = poczatek(d), t = []; for (var i = 0; i < 7; i++) t.push(dzienPlus(p, i)); return t; }
function posilki() { var p = POSILKI.filter(function (m) { return (D.st.ust.posilki || 'sok').indexOf(m) >= 0; }); return p.length ? p : ['o']; }

function rob() {
  for (var i = 0; i < arguments.length; i++) {
    var op = arguments[i];
    op.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    zastosuj(D.st, op); D.ops.push(op);
  }
  zapamietaj(); rysuj(); clearTimeout(budzik); budzik = setTimeout(synchro, 700);
}
function synchro() {
  if (!D.u || trwa) return Promise.resolve();
  trwa = true;
  var wys = D.ops.slice(), stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 40000);
  return fetch(D.u, { method: 'POST', body: JSON.stringify({ klucz: D.k, ops: wys }), signal: stop.signal, redirect: 'follow', credentials: 'omit' })
    .then(function (r) { return r.text(); })
    .then(function (t) {
      var o; try { o = JSON.parse(t); } catch (x) { throw { info: 'Arkusz nie odpowiada tak, jak powinien. Sprawdź we wdrożeniu, czy dostęp ma „Każdy”.' }; }
      if (!o.ok) throw { info: o.blad === 'klucz' ? 'Klucz się nie zgadza. Wklej nowy kod połączenia w Ustawieniach.' : 'Arkusz zgłasza błąd: ' + o.blad };
      var id = {}; wys.forEach(function (x) { id[x.id] = 1; });
      D.ops = D.ops.filter(function (x) { return !id[x.id]; });
      var st = o.stan; D.ops.forEach(function (x) { zastosuj(st, x); });
      var zmiana = JSON.stringify(st) !== JSON.stringify(D.st) || siec; D.st = st; D.kiedy = Date.now(); siec = ''; zapamietaj();
      if (zmiana || trasa()[0] === 'ustawienia') rysuj();
    })
    .catch(function (x) { var n = x && x.info ? x.info : 'brak'; if (n !== siec) { siec = n; rysuj(); } if (x && x.info && !D.st) throw x; if (!D.st) throw { info: 'Nie mogę połączyć się z arkuszem. Sprawdź internet i spróbuj jeszcze raz.' }; })
    .finally(function () { clearTimeout(t); trwa = false; if (D.ops.length && !siec) { clearTimeout(budzik); budzik = setTimeout(synchro, 300); } });
}

// ---------- nawigacja ----------
var glebia = 0;
function trasa() { return location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); }
function idz() { var c = [].slice.call(arguments).map(encodeURIComponent).join('/'); U.panel = null; if ('#/' + c === location.hash) { rysuj(); return; } glebia++; location.hash = '/' + c; }
function wroc(gdzie) { U.panel = null; if (glebia > 0) { glebia--; history.back(); } else { location.replace('#/' + gdzie); } }
window.addEventListener('hashchange', function () { U.panel = null; U.na = []; U.por = 0; U.nowe = ''; rysuj(); window.scrollTo(0, 0); });

// ---------- drobne części ----------
function gora(t, prawo, wstecz) { return '<header class="gl' + (wstecz !== undefined ? ' maly' : '') + '">' + (wstecz !== undefined ? '<button class="kolko" aria-label="Wróć"' + a('wroc', wstecz) + '>' + ik('lewo') + '</button>' : '') + '<h1>' + t + '</h1>' + (prawo || '') + '</header>'; }
function stanSieci() { return siec ? '<button class="siec"' + a('idz', 'ustawienia') + '>' + (siec === 'brak' ? 'Bez zasięgu' : 'Sprawdź połączenie') + '</button>' : ''; }
function nav(ja) {
  var ile = lista(D.st, dzis()).poz.filter(function (x) { return !x.ok; }).length;
  return '<nav class="nav" aria-label="Główne"><div>' + [['zakupy', 'Zakupy', 'kosz'], ['przepisy', 'Przepisy', 'ksi'], ['', 'Planer', 'kal'], ['inwentarz', 'Inwentarz', 'dom'], ['ustawienia', 'Ustawienia', 'ust']].map(function (n) {
    var o = n[0] === ja;
    return '<button class="' + (n[0] === '' ? 'sr' : '') + on(o) + '"' + (o ? ' aria-current="page"' : '') + a('idz', n[0]) + '>' + (n[0] === '' ? '<i>' + ik('kal', 26) + '</i>' : ik(n[2])) + n[1] + (n[0] === 'zakupy' && ile ? '<u>' + ile + '</u>' : '') + '</button>';
  }).join('') + '</div></nav>';
}
function znak(n) {
  var b = braki(D.st, n);
  return b.brak ? '<span class="zn d">Dokup ' + b.brak + '</span>' : b.niewiem ? '<span class="zn q">Sprawdź ' + b.niewiem + '</span>' : '<span class="zn m">Macie wszystko</span>';
}
function kiedyOst(r) {
  if (!r.razy) return czyNowy(r) ? 'nowość' : '';
  var d = r.ostatnio ? roznicaDni(r.ostatnio, dzis()) : null;
  return d === null ? '' : d <= 0 ? 'dzisiaj' : d === 1 ? 'wczoraj' : lm(d, 'dzień', 'dni', 'dni') + ' temu';
}
function krokD(n, v, kto) { return '<span class="krok"><button aria-label="' + e(n) + ': mniej"' + a(kto, n, -1) + '>−</button><b>' + v + '</b><button aria-label="' + e(n) + ': więcej"' + a(kto, n, 1) + '>+</button></span>'; }
function rzecz(p, kosz) {
  var k = typeof p.stan === 'number' || (p.licz === 'sztuki' && p.stan === ''), kl = { 'Jest': 'j', 'Kończy się': 'k', 'Nie ma': 'n' }[p.stan] || 'q', nl = !!D.st.zapas[p.n];
  return '<div class="rz"><span class="t"><b>' + e(p.n) + '</b><small>' + (nl ? 'na liście zakupów' : e(p.dzial)) + '</small></span>' +
    (kosz ? '<button class="kosz' + on(nl) + '" aria-pressed="' + nl + '" aria-label="' + e(p.n) + ': lista zakupów"' + a('kosz', p.n) + '>' + ik('kosz', 21) + '</button>' : '') +
    (k ? krokD(p.n, p.stan === '' ? '?' : li(p.stan) + ' ' + e(p.j), 'sztuki') : '<button class="stan st-' + kl + '"' + a('stan', p.n) + '>' + (p.stan === '' ? 'Zaznacz' : e(p.stan)) + '</button>') + '</div>';
}
function dniPasek(dni, kto, wyb, kropki) {
  return '<div class="dni">' + dni.map(function (d) {
    var o = typeof wyb === 'string' ? wyb === d : wyb.indexOf(d) >= 0;
    return '<button class="' + on(o) + (d === dzis() ? ' dz' : '') + '" aria-pressed="' + o + '" aria-label="' + dz(d) + '"' + a(kto, d) + '><span>' + KR[dt(d)] + '</span><b>' + (+d.slice(8)) + '</b>' + (kropki ? '<span class="kr">' + posilki().map(function (m) { return '<i class="' + (D.st.plan[klucz(d, m)] ? 'p' : '') + '"></i>'; }).join('') + '</span>' : '') + '</button>';
  }).join('') + '</div>';
}
function dymek(t) { var d = document.getElementById('dymek'); d.textContent = t; d.classList.add('on'); clearTimeout(dymek.t); dymek.t = setTimeout(function () { d.classList.remove('on'); }, 3600); }

// ---------- ekrany ----------
var E = {};
function przelacz(ja) { return '<div class="tabs">' + [['', 'Dzień'], ['tydzien', 'Cały tydzień']].map(function (x) { return '<button class="' + on(x[0] === ja) + '"' + a('idz', x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
function tydzStrzalki(d, gdzie) { return '<div class="rz"><button class="kolko" aria-label="Poprzedni tydzień"' + a('idz', gdzie, dzienPlus(d, -7)) + '>' + ik('lewo') + '</button><span class="t" style="text-align:center"><b>' + zakres(tydzien(d)[0], tydzien(d)[6]) + '</b></span><button class="kolko" aria-label="Następny tydzień"' + a('idz', gdzie, dzienPlus(d, 7)) + '>' + ik('prawo') + '</button></div>'; }
E[''] = E.dzien = function (t) {
  var d = /^\d{4}/.test(t[1] || '') ? t[1] : dzis();
  var h = gora('Planer', stanSieci()) + przelacz('') + tydzStrzalki(d, 'dzien') + dniPasek(tydzien(d), 'dzien', d, true);
  h += '<section class="cieplo"><h2 style="font-size:20px;padding:0 4px">' + (d === dzis() ? 'Dziś, ' + dz(d) : duza(dz(d))) + '</h2>' + posilki().map(function (m) {
    var k = klucz(d, m), w = D.st.plan[k];
    if (!w || !w.p) return '<div class="pos pusty rz"><span class="t"><small class="c-' + m + '"><b>' + MP[m][0] + '</b></small><span>' + (w ? 'Nic nie planujemy' : 'Jeszcze bez planu') + '</span></span><button class="j b"' + a('idz', 'planuj', d + '/' + m) + '>Dodaj</button></div>';
    var r = przepis(D.st, w.p), por = porcjeZ(D.st, k).map(dzienZ), kiedy = w.z ? (dzienZ(w.z) === d ? 'gotowe wcześniej' : 'gotowe ' + ZD[dt(dzienZ(w.z))]) : por.length ? 'też na ' + por.map(function (x) { return NAD[dt(x)]; }).join(' i ') : r ? r.czas + ' min' : '';
    return '<div class="pos rz">' + foto(w.p) + '<div class="t"><small class="c-' + m + '"><b>' + MP[m][0] + '</b>, ' + kiedy + '</small><button style="text-align:left"' + a('idz', 'przepis', w.p) + '><b>' + e(w.p) + '</b></button>' +
      (w.ok ? (w.z ? '' : '<button class="lk cz" style="align-self:flex-start"' + a('idz', 'po', k) + '>' + (czyNowy(r) ? 'Nowość: zostaje?' : 'Popraw zużycie') + '</button>') : '<button class="lk" style="align-self:flex-start"' + a('idz', 'planuj', d + '/' + m) + '>Zmień</button>') +
      '</div><button class="pt' + on(w.ok) + '" aria-pressed="' + !!w.ok + '" aria-label="Zrobione: ' + MP[m][0] + '"' + a('zrob', k) + '>' + ik('ptak', 24) + '</button></div>';
  }).join('') + '</section>';
  return h + '<button class="g"' + a('kroki', d) + '>Zaplanuj tydzień krok po kroku</button>' + nav('');
};
E.tydzien = function (t) {
  var d = /^\d{4}/.test(t[1] || '') ? t[1] : dzis(), pp = posilki(), st = 'style="grid-template-columns:44px repeat(' + pp.length + ',minmax(0,1fr))"', tla = { s: '#ffecc2', o: '#ffdccf', k: '#e6ddfa' };
  return gora('Planer', stanSieci()) + przelacz('tydzien') + tydzStrzalki(d, 'tydzien') + '<section class="karta" style="padding:10px 8px"><div class="tyg" ' + st + '><span></span>' + pp.map(function (m) { return '<span class="nl c-' + m + '" style="background:' + tla[m] + '">' + MP[m][0] + '</span>'; }).join('') + '</div>' +
    tydzien(d).map(function (x) {
      return '<div class="tyg' + (x === dzis() ? ' dz' : '') + '" ' + st + '><span style="align-self:center" class="sz">' + KR[dt(x)] + '<br><b style="font-size:18px;color:var(--tekst)">' + (+x.slice(8)) + '</b></span>' + pp.map(function (m) {
        var k = klucz(x, m), w = D.st.plan[k], il = w && w.p ? porcjeZ(D.st, k).length : 0;
        if (!w || !w.p) return '<button' + a('idz', 'planuj', x + '/' + m) + '><span class="pu"></span><span class="sz" style="font-size:13px">' + (w ? 'Wolne' : 'Dodaj') + '</span></button>';
        return '<button class="' + (w.ok ? 'ok' : '') + '"' + a('idz', 'dzien', x) + '>' + foto(w.p) + (w.z ? '<em>' + (dzienZ(w.z) === x ? 'gotowe' : ZD[dt(dzienZ(w.z))]) + '</em>' : il ? '<em>na ' + lm(il + 1, 'raz', 'razy', 'razy') + '</em>' : '') + '<span>' + e(w.p) + '</span></button>';
      }).join('') + '</div>';
    }).join('') + '</section><button class="g"' + a('kroki', d) + '>Zaplanuj tydzień krok po kroku</button>' + nav('');
};
function kandydaci(d, m) {
  var tyg = tydzien(d), uzyte = {};
  tyg.forEach(function (x) { posilki().forEach(function (y) { var w = D.st.plan[klucz(x, y)]; if (w && w.p && !(x === d && y === m)) uzyte[w.p] = uzyte[w.p] || x; }); });
  return D.st.przepisy.filter(function (r) { return r.status !== 'usunięty' && r.m.indexOf(m) >= 0; }).map(function (r) {
    var b = braki(D.st, r.n), pr = r.ratuje ? produkt(D.st, r.ratuje) : null, rat = pr && pr.stan === 'Kończy się';
    return { r: r, juz: uzyte[r.n], rat: rat, waga: (uzyte[r.n] ? 1000 : 0) + (rat ? -30 : 0) + b.brak * 10 + b.niewiem * 3 - Math.min(r.razy, 12) * 0.5 - (r.ostatnio ? Math.min(roznicaDni(r.ostatnio, dzis()), 30) * 0.1 : 1) };
  }).sort(function (x, y) { return x.waga - y.waga || x.r.n.localeCompare(y.r.n, 'pl'); });
}
// Posiłek, z którego są porcje: on sam albo ten, przy którym były gotowane
function zrodlo(k) { var w = D.st.plan[k]; return w && w.p ? w.z || k : ''; }
function wybraneNa(k) { var z = zrodlo(k); return z ? porcjeZ(D.st, z).map(dzienZ) : U.na; }
E.planuj = function (t) {
  var x = (t[1] || dzis() + '/o').split('/'), d = x[0], m = x[1], krok = x[2] === 'krok', dni = tydzien(d), nr = dni.indexOf(d), w = D.st.plan[klucz(d, m)], zr = zrodlo(klucz(d, m)), wyb = wybraneNa(klucz(d, m));
  var na = [1, 2, 3, 4, 5, 6].map(function (i) { return dzienPlus(d, i); }), max = wyb.length ? Math.max.apply(null, wyb.map(function (y) { return roznicaDni(zr ? dzienZ(zr) : d, y); })) : 0;
  var h = gora(duza(dz(d)), '', '') + (krok ? '<p class="sz" style="margin-top:-12px;padding-left:56px">Dzień ' + (nr + 1) + ' z 7</p>' + dniPasek(dni, 'krokdzien', d, true) : '');
  h += '<section class="cieplo" style="padding:10px;display:grid;gap:8px;grid-template-columns:repeat(' + posilki().length + ',minmax(0,1fr))">' + posilki().map(function (y) {
    var v = D.st.plan[klucz(d, y)];
    return '<button class="tyg" style="display:flex;flex-direction:column;gap:5px;background:#fff6f0;padding:6px;border:2px solid ' + (y === m ? 'var(--sliwka)' : 'transparent') + '" aria-pressed="' + (y === m) + '"' + a('krokposilek', y) + '><b class="c-' + y + '" style="font-weight:600">' + MP[y][0] + '</b>' + (v && v.p ? foto(v.p) : '<span class="pu" style="display:block"></span>') + '<span style="height:30px;overflow:hidden">' + (v ? (v.z ? 'Gotowe ' + ZD[dt(dzienZ(v.z))] : e(v.p) || 'Wolne') : 'Wybierz') + '</span></button>';
  }).join('') + '</section>';
  h += '<div class="rz"><h2 style="flex:1;font-size:19px">Co na ' + MP[m][1] + '?</h2>' + (w ? '<button class="lk"' + a('wyczysc', klucz(d, m)) + '>Wyczyść</button>' : '') + '<button class="j b"' + a('wybierz', '') + '>Nic</button></div>';
  h += '<section class="zolta" style="padding:10px"><div class="rz" style="padding:0 6px 8px"><b style="flex:1">' + (w && w.z ? 'Gotowane ' + (dzienZ(w.z) === d ? 'wcześniej' : (dt(dzienZ(w.z)) === 2 ? 'we ' : 'w ') + NAD[dt(dzienZ(w.z))]) + ', też na:' : 'Gotuję też na:') + '</b><span style="font-size:14px">' + (!wyb.length ? 'tylko ten dzień' : max > 3 ? 'później niż 3 dni: zamroź' : 'porcji razy ' + (wyb.length + 1)) + '</span></div>' + dniPasek(na, 'na', wyb) + '</section>';
  h += kandydaci(d, m).map(function (c) {
    var r = c.r;
    return '<button class="danie rz' + on(w && w.p === r.n) + '"' + a('wybierz', r.n) + '>' + foto(r.n) + '<span class="t"><b>' + e(r.n) + '</b><span class="zl">' + (c.juz ? '<span class="zn q">Już jest: ' + KR[dt(c.juz)] + '</span>' : c.rat ? '<span class="zn d">Ratuje: ' + e(r.ratuje.toLowerCase()) + '</span>' : znak(r.n)) + '<small>' + r.czas + ' min' + (kiedyOst(r) ? ', ' + kiedyOst(r) : '') + '</small></span></span></button>';
  }).join('') || '<p class="sz">Nie macie jeszcze przepisu na ' + MP[m][1] + '.</p>';
  if (krok) h += '<div style="height:10px"></div><div class="stopka">' + (nr < 6 ? '<button class="g"' + a('krokdzien', dni[nr + 1]) + '>Dalej: ' + PEL[dt(dni[nr + 1])] + '</button>' : '<button class="g"' + a('idz', 'zakupy') + '>Zobacz listę zakupów</button>') + '</div>';
  return h;
};
function ilosci(il) { return Object.keys(il).map(function (j) { var v = il[j]; return j === 'g' && v >= 1000 ? li(v / 1000) + ' kg' : j === 'ml' && v >= 1000 ? li(v / 1000) + ' l' : zj(v, j); }).join(' i '); }
// Na liście pokazujemy całe opakowania, a dokładną ilość drobnym drukiem
function naListe(x) {
  var pr = produkt(D.st, x.p), v = pr && x.il[pr.j], il = Object.assign({}, x.il), uw = '';
  if (v && /^(szt|op)/.test(pr.j)) { il[pr.j] = Math.max(1, Math.ceil(v - 0.02)); if (pr.op && (v !== il[pr.j] || !x.zapas)) { var w = {}; w[pr.op[1]] = v * pr.op[0]; uw = pr.op[1] === 'g' || pr.op[1] === 'ml' ? ilosci(w) : ''; } }
  return [ilosci(il), uw];
}
E.zakupy = function () {
  var L = lista(D.st, dzis()), wz = L.poz.filter(function (x) { return x.ok; }).length, il = L.poz.length, gr = {};
  L.poz.forEach(function (x) { (gr[x.dzial] = gr[x.dzial] || []).push(x); });
  var kol = D.st.dzialy.concat(Object.keys(gr).filter(function (g) { return D.st.dzialy.indexOf(g) < 0; }));
  var h = gora('Zakupy', stanSieci() || (L.od ? '<span class="sz">' + zakres(L.od, L.do) + '</span>' : ''));
  if (il) h += '<section class="cieplo"><div class="rz"><span class="t"><span><b style="font-size:34px;font-weight:700">' + (il - wz) + '</b> <span class="sz" style="color:#6b5160">do kupienia, mam ' + wz + '</span></span></span><button class="g sr"' + (wz ? '' : ' disabled') + a('koniec') + '>Kupione</button></div><div class="pasek" style="margin-top:8px"><i style="width:' + Math.round(100 * wz / il) + '%"></i></div></section>';
  else h += '<section class="cieplo"><h2 style="font-size:19px">Lista jest pusta</h2><p style="margin:4px 0 14px">Zaplanuj posiłki, a brakujące składniki pojawią się tu same. Możesz też dopisać coś ręcznie niżej.</p><button class="g"' + a('kroki', dzis()) + '>Zaplanuj tydzień</button></section>';
  if (L.sprawdz.length) h += '<section class="zolta"><h2>Sprawdź w szafce</h2><div class="lista">' + L.sprawdz.map(function (x) { return '<div class="rz" style="border-color:#f2dcab"><span class="t"><b>' + e(x.p) + '</b><small style="color:inherit">' + e(x.dla.join(', ')) + '</small></span><button class="j b" style="padding:0 12px"' + a('jest', x.p) + '>Mamy</button><button class="j b" style="padding:0 12px"' + a('niema', x.p) + '>Kupić</button></div>'; }).join('') + '</div></section>';
  kol.forEach(function (g, i) {
    if (!gr[g]) return;
    h += '<section class="karta"><h2 style="font-size:15px;display:flex;align-items:center;gap:10px"><i class="kr2" style="background:' + KOLD[i % KOLD.length] + '"></i>' + e(g) + '</h2><div class="lista">' + gr[g].sort(function (x, y) { return x.p.localeCompare(y.p, 'pl'); }).map(function (x) {
      var nl = naListe(x);
      return '<div class="rz"><button class="poz rz' + on(x.ok) + '" style="flex:1;min-width:0;min-height:46px" aria-pressed="' + x.ok + '"' + a('mam', x.p) + '><span class="kw">' + (x.ok ? ik('ptak', 18) : '') + '</span><span class="t"><b>' + e(x.p) + '</b><small>' + e((nl[1] ? [nl[1]] : []).concat(x.dla).join(', ')) + '</small></span><span class="il">' + e(nl[0]) + '</span></button>' + (x.zapas && !x.ok ? '<button class="kosz" aria-label="Zmień zapas: ' + e(x.p) + '"' + a('panelzapas', x.p) + '>' + ik('ust', 19) + '</button>' : '') + '</div>';
    }).join('') + '</div></section>';
  });
  if (L.konczy.length) h += '<section class="karta"><h2 style="font-size:15px">Kończy się w domu, dorzucić?</h2><div class="chipy zaw" style="margin-top:10px">' + L.konczy.map(function (n) { return '<button class="j"' + a('kosz', n) + '>+ ' + e(n) + '</button>'; }).join('') + '</div></section>';
  var q = maly(U.nowe.trim()), tr = q.length > 1 ? D.st.produkty.filter(function (p) { return maly(p.n).indexOf(q) >= 0; }).slice(0, 5) : [];
  h += '<div class="dopisz">' + (q.length > 1 ? '<section class="podp"><b>Z Waszej bazy, na zapas</b><div class="lista">' + tr.map(function (p) {
    var n = D.st.zapas[p.n], s = p.stan === '' ? 'nie wiem, czy jest' : typeof p.stan === 'number' ? 'w domu: ' + li(p.stan) + ' ' + p.j : p.stan.toLowerCase();
    return '<button class="rz"' + a('dorzuc', p.n) + '><span class="t"><b>' + e(p.n) + '</b><small>' + e(p.dzial) + ', ' + e(s) + '</small></span><span class="zn ' + (n ? 'm' : 'q') + '" style="align-self:center;padding:8px 12px">' + (n ? 'Na liście' : '+ Dodaj') + '</span></button>';
  }).join('') + '<button class="lk cz" style="text-align:left;text-decoration:none;font-size:16px"' + a('nowyprodukt', U.nowe.trim()) + '>Nowy produkt: „' + e(U.nowe.trim()) + '”</button></div></section>' : '') + '<form data-f="dopisz"><input id="nowe" class="pole" autocomplete="off" enterkeyhint="done" aria-label="Dopisz do listy" placeholder="Dopisz, np. kurczak" value="' + e(U.nowe) + '"></form></div>';
  return h + nav('zakupy');
};
E.przepisy = function () {
  var q = maly(U.szuk.trim()), F = U.fil, w = D.st.przepisy.filter(function (r) {
    if (r.status === 'usunięty' || (U.post && r.m.indexOf(U.post) < 0)) return false;
    if (F.rodzaj.length && F.rodzaj.indexOf(r.rodzaj) < 0 || F.glowny.length && F.glowny.indexOf(r.glowny) < 0) return false;
    if (F.szybko.indexOf('Do 30 minut') >= 0 && r.czas > 30) return false;
    if (F.szybko.indexOf('Macie wszystko') >= 0) { var b = braki(D.st, r.n); if (b.brak || b.niewiem) return false; }
    return !q || maly(r.n + ' ' + (D.st.skladniki[r.n] || []).map(function (s) { return s.p; }).join(' ')).indexOf(q) >= 0;
  }), por = {
    razy: function (x, y) { return y.razy - x.razy; }, czas: function (x, y) { return x.czas - y.czas; }, az: function () { return 0; },
    dawno: function (x, y) { return (x.ostatnio || '9') < (y.ostatnio || '9') ? -1 : 1; },
    mamy: function (x, y) { var i = braki(D.st, x.n), j = braki(D.st, y.n); return i.brak * 10 + i.niewiem - j.brak * 10 - j.niewiem; }
  };
  w.sort(function (x, y) { return por[U.sort](x, y) || x.n.localeCompare(y.n, 'pl'); });
  var il = F.rodzaj.length + F.glowny.length + F.szybko.length;
  return gora('Przepisy', stanSieci() || '<span class="sz">' + w.length + '</span>') + '<input id="szuk" class="pole" type="search" aria-label="Szukaj" placeholder="Szukaj dania lub składnika" value="' + e(U.szuk) + '">' +
    '<div class="tabs">' + [['', 'Wszystko'], ['s', 'Śniadania'], ['o', 'Obiady'], ['k', 'Kolacje']].map(function (x) { return '<button class="' + on(U.post === x[0]) + '" aria-pressed="' + (U.post === x[0]) + '"' + a('post', x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="rz"><select id="sort" class="pole" aria-label="Sortowanie">' + [['razy', 'Najczęściej robione'], ['dawno', 'Dawno nie było'], ['mamy', 'Najmniej do dokupienia'], ['czas', 'Najszybsze'], ['az', 'Alfabetycznie']].map(function (x) { return '<option value="' + x[0] + '"' + (U.sort === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><button class="chip' + on(il) + '"' + a('panelfiltry') + '>Filtry' + (il ? ': ' + il : '') + '</button></div>' +
    (w.map(function (r) { return '<button class="danie rz"' + a('idz', 'przepis', r.n) + '>' + foto(r.n) + '<span class="t"><b>' + e(r.n) + '</b><span class="zl">' + znak(r.n) + '<small>' + r.czas + ' min' + (r.razy ? ', ' + kiedyOst(r) : '') + '</small></span></span><span class="licz" aria-label="Robione ' + lm(r.razy, 'raz', 'razy', 'razy') + '">' + r.razy + '×</span></button>'; }).join('') || '<p class="sz" style="text-align:center;padding:30px 16px">Nic nie pasuje. Zdejmij filtr albo wyczyść szukanie.</p>') + nav('przepisy');
};
E.przepis = function (t) {
  var r = przepis(D.st, t[1]);
  if (!r) return gora('Nie ma takiego przepisu', '', 'przepisy');
  var por = U.por || (r.przelicz ? D.st.ust.porcje : r.porcje), sk = (r.przelicz ? 1 : 1) * por / r.porcje;
  return '<div class="hero">' + foto(r.n) + '<div class="gl"><button class="kolko" aria-label="Wróć"' + a('wroc', 'przepisy') + '>' + ik('lewo') + '</button></div></div><div class="nakladka"><h1 style="font-size:26px;line-height:1.15">' + e(r.n) + '</h1>' +
    '<div class="trzy"><span style="background:#cdeceb;color:#1a5f5f">Czas<b>' + r.czas + ' min</b></span><span style="background:#ffdccf;color:#a33e26">Robione<b>' + lm(r.razy, 'raz', 'razy', 'razy') + '</b></span><span style="background:#e6ddfa;color:#5b3fa3">Ostatnio<b>' + (r.razy && r.ostatnio ? kiedyOst(r) : 'brak') + '</b></span></div>' +
    (r.nasze ? '<section class="zolta"><h2>Po naszemu</h2><p>' + e(r.nasze) + '</p></section>' : '') +
    '<section class="karta"><div class="rz"><h2 style="flex:1">Składniki</h2><span class="krok" style="width:150px"><button aria-label="Mniej porcji"' + a('porcje', por, -1) + '>−</button><b>' + (r.przelicz ? lm(por, 'porcja', 'porcje', 'porcji') : lm(por, 'sztuka', 'sztuki', 'sztuk')) + '</b><button aria-label="Więcej porcji"' + a('porcje', por, 1) + '>+</button></span></div><div class="lista">' + (D.st.skladniki[r.n] || []).map(function (s) {
      var il = s.il * sk, st = czyStarczy(produkt(D.st, s.p), il, s.j);
      return '<div class="rz" style="min-height:46px"><i class="kr2" title="" style="background:' + { t: '#35a3a3', n: '#e8785c', '?': '#d9c3b6' }[st] + '"></i><span class="t"><b style="font-weight:' + (s.kon ? 600 : 400) + '">' + e(s.p) + '</b>' + (!s.kon || s.zam ? '<small>' + [s.kon ? '' : 'opcjonalnie', s.zam ? 'albo ' + e(s.zam.toLowerCase()) : ''].filter(Boolean).join(', ') + '</small>' : '') + '</span><span class="il">' + e(zj(il, s.j)) + '</span></div>';
    }).join('') + '</div><p class="pod" style="margin-top:8px">Zielone macie, czerwonego brakuje, szarego nie ma w spisie.</p></section>' +
    (r.opis ? '<section class="karta"><h2>Jak robimy</h2><p style="margin-top:6px;line-height:1.45">' + e(r.opis) + '</p></section>' : '') +
    (r.dziecko ? '<section class="karta" style="background:#e6ddfa"><h2 style="color:#5b3fa3">Dla dziecka</h2><p style="margin-top:4px">' + e(r.dziecko) + '</p></section>' : '') +
    (r.dni ? '<p class="sz">W lodówce wytrzyma ' + lm(r.dni, 'dzień', 'dni', 'dni') + '.</p>' : '') +
    (r.zrodlo ? '<p class="sz">Źródło: ' + (/^https:\/\//.test(r.zrodlo) ? '<a target="_blank" rel="noopener noreferrer" href="' + e(r.zrodlo) + '">' + e(r.zrodlo.split('/')[2]) + '</a>' : e(r.zrodlo)) + '</p>' : '') + '</div><div class="stopka"><button class="g"' + a('paneldodaj', r.n) + '>Dodaj do planu</button></div>';
};
E.inwentarz = function () {
  var P = D.st.produkty.filter(function (p) { return p.pilnuj; }), z = P.filter(function (p) { return p.stan !== ''; }).length, bez = 0, dwa = 0;
  D.st.przepisy.forEach(function (r) { if (r.status === 'usunięty') return; var b = braki(D.st, r.n), x = b.brak + b.niewiem; if (!x) bez++; else if (x <= 2) dwa++; });
  var pol = z < P.length * 0.6;
  return gora('Inwentarz', stanSieci()) + '<section class="cieplo rz"><span class="t"><b style="font-size:20px;font-weight:700">' + (pol ? 'Spisane ' + z + ' z ' + P.length : lm(bez, 'danie', 'dania', 'dań') + ' bez zakupów') + '</b><span style="color:#6b5160;font-size:15px">' + (pol ? 'Przejdź po miejscach i zaznacz, co macie. Im pełniejszy spis, tym krótsza lista zakupów.' : 'Do kolejnych ' + dwa + ' brakuje najwyżej dwóch rzeczy.') + '</span></span><button class="g sr"' + (pol ? a('spis') : a('kroki', dzis())) + '>' + (pol ? 'Spisz' : 'Planuj') + '</button></section>' +
    '<div class="kafle">' + miejsca().map(function (m, i) { var k = KOLM[i % KOLM.length], w = P.filter(function (p) { return p.miejsce === m; }); return '<button class="kafel" style="background:' + k[0] + '"' + a('idz', 'miejsce', m) + '><span><span class="ik" style="color:' + k[1] + '">' + ik(m, 23) + '</span>' + w.length + '</span><span>' + e(m) + '</span></button>'; }).join('') + '</div>' +
    '<p class="sz">Paragon z Lidla wrzuć na czat do Claude. Nowe produkty pojawią się tu po odświeżeniu.</p>' + nav('inwentarz');
};
function miejsca() { var m = D.st.miejsca.slice(); D.st.produkty.forEach(function (p) { if (p.miejsce && m.indexOf(p.miejsce) < 0) m.push(p.miejsce); }); return m; }
E.miejsce = function (t) {
  var m = t[1], w = D.st.produkty.filter(function (p) { return p.miejsce === m && (!U.spis || p.stan === ''); }).sort(function (x, y) { return x.n.localeCompare(y.n, 'pl'); });
  var got = []; if (m === 'Lodówka') Object.keys(D.st.plan).sort().forEach(function (k) { var x = D.st.plan[k]; if (x.z && !x.ok && dzienZ(k) >= dzis() && D.st.plan[x.z] && D.st.plan[x.z].ok) got.push([x.p, k]); });
  return gora(e(m), stanSieci(), 'inwentarz') + '<div class="chipy">' + miejsca().map(function (x) { return '<button class="chip' + on(x === m) + '"' + a('miejsce', x) + '>' + e(x) + '</button>'; }).join('') + '</div>' +
    '<div class="tabs"><button class="' + on(!U.spis) + '"' + a('spisany', '') + '>Wszystko</button><button class="' + on(U.spis) + '"' + a('spisany', '1') + '>Do spisania</button></div>' +
    (got.length && !U.spis ? '<section class="zolta"><h2>Gotowe porcje</h2>' + got.map(function (g) { return '<p style="margin-top:4px">' + e(g[0]) + ', na ' + NAD[dt(dzienZ(g[1]))] + '</p>'; }).join('') + '</section>' : '') +
    (w.length ? '<section class="karta lista" style="padding:4px 12px 4px 16px">' + w.map(function (p) { return rzecz(p, true); }).join('') + '</section>' : '<p class="sz" style="text-align:center;padding:26px">' + (U.spis ? 'Tu wszystko spisane.' : 'Pusto. Dodaj pierwszą rzecz niżej.') + '</p>') +
    '<div class="dopisz"><form data-f="rzecz"><input id="nowe" class="pole" autocomplete="off" enterkeyhint="done" aria-label="Dodaj rzecz" placeholder="Dodaj rzecz" value="' + e(U.nowe) + '"><button class="g sr" style="min-height:50px">Dodaj</button></form></div>' + nav('inwentarz');
};
E.po = function (t) {
  var k = t[1], w = D.st.plan[k];
  if (!w || !w.p) return gora('Tego posiłku już nie ma w planie', '', '');
  var r = przepis(D.st, w.p), d = dzienZ(k), m = posilekZ(k), por = porcjeZ(D.st, k), na = [1, 2, 3, 4, 5, 6].map(function (i) { return dzienPlus(d, i); }), byl = {};
  return gora('Po posiłku', '', '') + '<section class="cieplo"><div class="rz">' + foto(w.p).replace('<img', '<img style="width:96px;height:96px;border-radius:22px;flex-shrink:0"') + '<span class="t"><small>' + MP[m][0] + ', ' + dz(d) + '</small><b style="font-size:18px">' + e(w.p) + '</b></span></div>' +
    (czyNowy(r) ? '<h2 style="font-size:18px;margin:14px 0 8px">Zostaje w Waszej bazie?</h2><button class="g"' + a('zostaje', w.p) + '>Tak, będziemy powtarzać</button><button class="g" style="background:#fff6f0;color:#a33e26;margin-top:8px"' + a('usun', w.p) + '>Nie, usuń przepis</button>' : '') + '</section>' +
    '<section class="zolta" style="padding:12px 10px"><h2 style="padding:0 6px 10px">Coś zostało? Zjemy to w:</h2>' + dniPasek(na, 'reszta', por.filter(function (x) { return posilekZ(x) === m; }).map(dzienZ)) + '</section>' +
    '<section class="karta"><h2>Co się zmieniło w zapasach</h2><p class="pod">Sztuki odjęły się same. Popraw, jeśli coś się kończy.</p><div class="lista">' + skladnikiNa(D.st, w.p, 1).filter(function (s) { if (byl[s.p]) return false; byl[s.p] = 1; return produkt(D.st, s.p); }).map(function (s) { return rzecz(produkt(D.st, s.p), true); }).join('') + '</div></section><div class="stopka"><button class="g"' + a('wroc', '') + '>Gotowe</button></div>';
};
E.ustawienia = function () {
  var u = D.st.ust;
  function prz(akcja, v, nazwa, jest) { return '<button class="rz" role="switch" aria-checked="' + jest + '"' + a(akcja, v) + '><span class="t">' + nazwa + '</span><span class="prz"></span></button>'; }
  return gora('Ustawienia', stanSieci()) + '<section class="karta"><h2>Planowanie</h2><div class="lista"><label class="rz"><span class="t">Tydzień zaczyna się w</span><select id="start" class="pole" style="width:165px">' + [['pt', 'piątek'], ['sob', 'sobotę'], ['pon', 'poniedziałek']].map(function (x) { return '<option value="' + x[0] + '"' + (u.start === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label><div class="rz"><span class="t">Porcji na posiłek</span>' + krokD('Porcje', u.porcje, 'ustporcje') + '</div></div></section>' +
    '<section class="karta"><h2>O które posiłki pytać</h2><div class="lista">' + POSILKI.map(function (m) { return prz('ustposilek', m, MP[m][0], (u.posilki || 'sok').indexOf(m) >= 0); }).join('') + '</div></section>' +
    '<section class="karta"><h2>Połączenie z arkuszem</h2><p style="margin:6px 0 12px">' + (siec === 'brak' ? 'Brak internetu. Wszystko zapisuje się w telefonie i dojdzie później.' : siec ? e(siec) : 'Działa. Ostatnia synchronizacja: ' + (D.kiedy ? new Date(D.kiedy).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }) : 'jeszcze nie było') + '.') + (D.ops.length ? ' Czeka na wysłanie: ' + D.ops.length + '.' : '') + '</p><div class="rz"><button class="j" style="flex:1"' + a('synchro') + '>Synchronizuj</button><button class="j" style="flex:1;color:#a33e26"' + a('panelrozlacz') + '>Rozłącz</button></div></section>' + nav('ustawienia');
};
function start() {
  return '<div style="text-align:center;padding:24px 8px 4px"><img src="ikona-192.png" alt="" style="width:92px;height:92px;border-radius:24px;margin:0 auto 18px"><h1 style="font-size:28px">Planer posiłków</h1><p class="sz" style="font-size:16px;margin-top:8px">Wklej kod połączenia. Znajdziesz go w arkuszu, w menu Planer, pozycja „Pokaż kod połączenia”.</p></div><form data-f="polacz" style="display:flex;flex-direction:column;gap:12px"><textarea id="kod" class="pole" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Kod połączenia" placeholder="PL1.…">' + e(U.kod) + '</textarea>' + (U.blad ? '<p style="color:#a33e26;font-weight:600">' + e(U.blad) + '</p>' : '') + '<button class="g"' + (U.laczy ? ' disabled' : '') + '>' + (U.laczy ? 'Łączę z arkuszem…' : 'Połącz') + '</button></form>' +
    (window.navigator.standalone === false ? '<section class="zolta"><h2>Najpierw dodaj ikonkę</h2><p style="margin-top:4px">W Safari wybierz Udostępnij, potem „Do ekranu początkowego”. Otwórz Planer z ikonki i dopiero tam wklej kod. Safari i ikonka mają osobną pamięć.</p></section>' : '');
}

// ---------- panele ----------
var P = {
  filtry: function () {
    function gr(k, t, l) { return '<div><h3 class="sz" style="margin-bottom:8px">' + t + '</h3><div class="chipy zaw">' + l.map(function (x) { return '<button class="chip' + on(U.fil[k].indexOf(x) >= 0) + '" aria-pressed="' + (U.fil[k].indexOf(x) >= 0) + '"' + a('filtr', k, x) + '>' + e(duza(x)) + '</button>'; }).join('') + '</div></div>'; }
    function war(k) { var w = {}; D.st.przepisy.forEach(function (r) { if (r[k] && r.status !== 'usunięty') w[r[k]] = 1; }); return Object.keys(w).sort(function (x, y) { return x.localeCompare(y, 'pl'); }); }
    return '<div class="rz"><h2 style="flex:1">Filtry</h2><button class="lk cz"' + a('czyscfiltry') + '>Wyczyść</button></div>' + gr('szybko', 'Szybki wybór', ['Do 30 minut', 'Macie wszystko']) + gr('rodzaj', 'Rodzaj dania', war('rodzaj')) + gr('glowny', 'Główny składnik', war('glowny')) + '<button class="g"' + a('zamknij') + '>Pokaż przepisy</button>';
  },
  dodaj: function (v) {
    var r = przepis(D.st, v.n), d = v.d || dzis(), dni = []; for (var i = 0; i < 7; i++) dni.push(dzienPlus(dzis(), i));
    return '<h2>' + e(v.n) + '</h2>' + dniPasek(dni, 'dodajdzien', d) + '<div class="trzy">' + POSILKI.filter(function (m) { return r.m.indexOf(m) >= 0; }).map(function (m) { return '<button class="g" style="padding:0 8px"' + a('dodajposilek', m) + '>' + MP[m][0] + '</button>'; }).join('') + '</div><button class="lk"' + a('zamknij') + '>Anuluj</button>';
  },
  koniec: function () {
    var L = lista(D.st, dzis()).poz.filter(function (x) { return x.ok; });
    return '<h2>Dodaj do inwentarza</h2><p class="sz">Popraw liczby, jeśli kupiliście więcej albo mniej.</p><div class="lista">' + L.map(function (x) {
      var n = doDodania(D.st, x), v = U.ile[x.p] === undefined ? n : U.ile[x.p], pr = produkt(D.st, x.p);
      return '<div class="rz"><span class="t"><b>' + e(x.p) + '</b><small>' + e(pr ? pr.miejsce : '') + '</small></span>' + (n === null ? '<span class="zn m" style="align-self:center;padding:8px 14px">Jest</span>' : krokD(x.p, li(v) + ' ' + e(pr.j), 'ilekup')) + '</div>';
    }).join('') + '</div><button class="g"' + a('koniecok') + '>Dodaj ' + lm(L.length, 'produkt', 'produkty', 'produktów') + '</button><button class="lk"' + a('zamknij') + '>Jeszcze kupujemy</button>';
  },
  zapas: function (v) { var p = produkt(D.st, v.n); return '<h2>' + e(v.n) + '</h2><div class="rz"><span class="t">Na zapas</span>' + krokD(v.n, li(D.st.zapas[v.n] || 0) + ' ' + e(p ? p.j : ''), 'ilezapas') + '</div><button class="g"' + a('zamknij') + '>Gotowe</button><button class="lk cz"' + a('usunzapas', v.n) + '>Usuń zapas z listy</button>'; },
  produkt: function (v) {
    function opc(id, l, w) { return '<select class="pole" id="' + id + '">' + l.map(function (x) { return '<option' + (x === w ? ' selected' : '') + '>' + e(x) + '</option>'; }).join('') + '</select>'; }
    return '<h2>Nowy produkt</h2><form data-f="produkt" style="display:flex;flex-direction:column;gap:12px"><label>Nazwa<input class="pole" id="p-n" value="' + e(duza(v.n)) + '"></label><label>Dział w sklepie' + opc('p-d', D.st.dzialy, 'Inne') + '</label><label>Miejsce w domu' + opc('p-m', miejsca(), v.m || 'Szafka cargo') + '</label><label>Jak liczymy' + opc('p-l', ['Jest / Kończy się / Nie ma', 'Na sztuki', 'Na opakowania'], '') + '</label><button class="g">Dodaj</button></form><button class="lk"' + a('zamknij') + '>Anuluj</button>';
  },
  rozlacz: function () { return '<h2>Rozłączyć ten telefon?</h2><p>' + (D.ops.length ? 'Zmiany, które nie doszły jeszcze do arkusza (' + D.ops.length + '), przepadną. ' : '') + 'Dane w arkuszu zostają. Żeby wrócić, trzeba będzie wkleić kod połączenia.</p><button class="g" style="background:#a33e26"' + a('rozlacz') + '>Rozłącz</button><button class="lk"' + a('zamknij') + '>Zostaw</button>'; }
};
function panel(n, v) { U.panel = { n: n, v: v || {} }; rysuj(); }

// ---------- akcje ----------
function nastepny(d, m) {
  var t = tydzien(d), pp = posilki(), i = t.indexOf(d) * pp.length + pp.indexOf(m);
  for (var j = i + 1; j < 7 * pp.length; j++) { var x = t[Math.floor(j / pp.length)], y = pp[j % pp.length]; if (!D.st.plan[klucz(x, y)]) return [x, y]; }
  return null;
}
function podmien(d, m, krok) { U.na = []; history.replaceState(null, '', '#/planuj/' + encodeURIComponent(d + '/' + m + (krok ? '/krok' : ''))); rysuj(); window.scrollTo(0, 0); }
function przelaczL(l, x) { var i = l.indexOf(x); if (i < 0) l.push(x); else l.splice(i, 1); }
var A = {
  idz: function (v, w) { if (w === undefined) idz.apply(null, v ? [v] : []); else idz(v, w); }, wroc: function (v) { wroc(v); },
  dzien: function (v) { history.replaceState(null, '', '#/dzien/' + v); rysuj(); }, miejsce: function (v) { U.nowe = ''; history.replaceState(null, '', '#/miejsce/' + encodeURIComponent(v)); rysuj(); window.scrollTo(0, 0); },
  kroki: function (v) {
    var d = v < dzis() ? dzis() : v, t = tydzien(d), pp = posilki();
    for (var i = 0; i < 7; i++) if (t[i] >= dzis()) for (var j = 0; j < pp.length; j++) if (!D.st.plan[klucz(t[i], pp[j])]) return idz('planuj', t[i] + '/' + pp[j] + '/krok');
    idz('planuj', d + '/' + pp[0] + '/krok');
  },
  krokdzien: function (v) { var pp = posilki(), m = pp.filter(function (x) { return !D.st.plan[klucz(v, x)]; })[0] || pp[0]; podmien(v, m, true); },
  krokposilek: function (v) { var x = trasa()[1].split('/'); podmien(x[0], v, x[2] === 'krok'); },
  // Przed wyborem dania dni tylko się zaznaczają. Gdy danie już jest w planie, zmiana zapisuje się od razu.
  na: function (v) {
    var x = trasa()[1].split('/'), z = zrodlo(klucz(x[0], x[1]));
    if (!z) { przelaczL(U.na, v); rysuj(); return; }
    var w = D.st.plan[z], r = przepis(D.st, w.p), k = klucz(v, posilekZ(z)), q = D.st.plan[k];
    if (q && q.z === z) {
      if (q.ok) { dymek('Ta porcja jest już zjedzona. Najpierw cofnij „Zrobione”.'); return; }
      rob({ t: 'reszta', k: z, d: v, ok: false }); dymek('Zapisane. Na ' + NAD[dt(v)] + ' już nie gotujecie.'); return;
    }
    if (r && r.dni && roznicaDni(dzienZ(z), v) > r.dni) { dymek(w.p + ' wytrzyma w lodówce ' + lm(r.dni, 'dzień', 'dni', 'dni') + '. Na ' + NAD[dt(v)] + ' nie wpisuję.'); return; }
    if (q && q.ok) { dymek('Na ' + NAD[dt(v)] + ' jest już zrobiony posiłek, zostawiam go.'); return; }
    var ops = [{ t: 'reszta', k: z, d: v, ok: true }];
    if (q) ops.unshift({ t: 'plan', k: k, p: null });
    rob.apply(null, ops); dymek('Zapisane: ' + w.p + ' też na ' + NAD[dt(v)] + (q && q.p ? ', zamiast: ' + q.p : '') + '.');
  },
  wybierz: function (v) {
    var x = trasa()[1].split('/'), d = x[0], m = x[1], r = v ? przepis(D.st, v) : null, st = D.st.plan[klucz(d, m)];
    if (st && st.ok) { dymek('Ten posiłek jest już odhaczony. Najpierw cofnij „Zrobione”.'); return; }
    if (v && st && st.p === v) { if (x[2] === 'krok') { var nn = nastepny(d, m); if (nn) podmien(nn[0], nn[1], true); else idz('zakupy'); } else wroc('dzien/' + d); return; }
    var na = !v || (st && st.z) ? [] : (st && st.p ? wybraneNa(klucz(d, m)) : U.na).slice().sort(), za = r && r.dni ? na.filter(function (y) { return roznicaDni(d, y) > r.dni; }) : [];
    na = na.filter(function (y) { return za.indexOf(y) < 0; });
    var zaj = na.filter(function (y) { var q = D.st.plan[klucz(y, m)]; return q && q.ok; });
    rob({ t: 'plan', k: klucz(d, m), p: v, na: na });
    if (za.length) dymek(v + ' wytrzyma w lodówce ' + lm(r.dni, 'dzień', 'dni', 'dni') + '. Na ' + za.map(function (y) { return NAD[dt(y)]; }).join(' i ') + ' nie wpisuję.');
    else if (zaj.length) dymek('Na ' + NAD[dt(zaj[0])] + ' jest już zrobiony posiłek, zostawiam go.');
    if (x[2] !== 'krok') { wroc('dzien/' + d); return; }
    var n = nastepny(d, m); if (n) podmien(n[0], n[1], true); else { dymek('Cały tydzień zaplanowany.'); idz('zakupy'); }
  },
  wyczysc: function (v) { rob({ t: 'plan', k: v, p: null }); },
  zrob: function (v) { var w = D.st.plan[v], ok = !w.ok; rob({ t: 'zrob', k: v, ok: ok }); if (ok) dymek(w.z ? 'Smacznego. Porcja zniknęła z lodówki.' : czyNowy(przepis(D.st, w.p)) ? 'Zapisane. Zdecydujcie, czy przepis zostaje.' : 'Zapisane. Składniki odjęte z zapasów.'); },
  reszta: function (v) { var k = trasa()[1], x = D.st.plan[klucz(v, posilekZ(k))]; if (x && x.z !== k && x.p) { dymek('Na ' + NAD[dt(v)] + ' jest już zaplanowane: ' + x.p + '.'); return; } rob({ t: 'reszta', k: k, d: v, ok: !(x && x.z === k) }); },
  zostaje: function (v) { rob({ t: 'przepis', n: v, zostaje: true }); dymek('Zostaje w bazie.'); }, usun: function (v) { rob({ t: 'przepis', n: v, zostaje: false }); dymek('Usunięty. Nie będę go już podpowiadać.'); wroc(''); },
  mam: function (v) { rob({ t: 'mam', p: v, ok: !D.st.mam[v] }); }, jest: function (v) { rob({ t: 'stan', p: v, v: 'Jest' }); }, niema: function (v) { rob({ t: 'stan', p: v, v: 'Nie ma' }); },
  kosz: function (v) { rob({ t: 'zapas', p: v, n: D.st.zapas[v] ? 0 : krokIl(v) }); }, dorzuc: function (v) { if (!D.st.zapas[v]) { U.nowe = ''; rob({ t: 'zapas', p: v, n: krokIl(v) }); dymek(v + ' na liście.'); } else { U.nowe = ''; panel('zapas', { n: v }); } },
  panelzapas: function (v) { panel('zapas', { n: v }); }, ilezapas: function (v, w) { var s = krokIl(v); rob({ t: 'zapas', p: v, n: Math.max(s, zaokr(D.st.zapas[v] + w * s)) }); }, usunzapas: function (v) { U.panel = null; rob({ t: 'zapas', p: v, n: 0 }); },
  nowyprodukt: function (v) { panel('produkt', { n: v, zapas: true }); },
  stan: function (v) { var p = produkt(D.st, v); rob({ t: 'stan', p: v, v: { 'Jest': 'Kończy się', 'Kończy się': 'Nie ma' }[p.stan] || 'Jest' }); },
  sztuki: function (v, w) { var p = produkt(D.st, v), s = krokIl(v), n = typeof p.stan === 'number' ? p.stan : 0; rob({ t: 'stan', p: v, v: Math.max(0, zaokr(n + w * s)) }); },
  koniec: function () { U.ile = {}; panel('koniec'); },
  ilekup: function (v, w) { var x = lista(D.st, dzis()).poz.filter(function (y) { return y.p === v; })[0], n = U.ile[v] === undefined ? doDodania(D.st, x) : U.ile[v]; U.ile[v] = Math.max(0, n + (+w)); rysuj(); },
  koniecok: function () { var r = lista(D.st, dzis()).poz.filter(function (x) { return x.ok; }).map(function (x) { var n = doDodania(D.st, x); return { p: x.p, n: n === null ? null : U.ile[x.p] === undefined ? n : U.ile[x.p] }; }); U.panel = null; rob({ t: 'koniec', rzeczy: r }); dymek('Dodane do inwentarza: ' + r.length + '.'); },
  post: function (v) { U.post = v; rysuj(); }, panelfiltry: function () { panel('filtry'); }, filtr: function (v, w) { przelaczL(U.fil[v], w); rysuj(); }, czyscfiltry: function () { U.fil = { rodzaj: [], glowny: [], szybko: [] }; rysuj(); },
  porcje: function (v, w) { U.por = Math.max(1, +v + (+w)); rysuj(); }, paneldodaj: function (v) { panel('dodaj', { n: v }); }, dodajdzien: function (v) { U.panel.v.d = v; rysuj(); },
  dodajposilek: function (v) { var x = U.panel.v, d = x.d || dzis(), w = D.st.plan[klucz(d, v)]; if (w && w.ok) { dymek('Ten posiłek jest już odhaczony.'); return; } U.panel = null; rob({ t: 'plan', k: klucz(d, v), p: x.n, na: [] }); dymek(x.n + ': ' + PEL[dt(d)] + ', ' + MP[v][0].toLowerCase() + '.'); },
  spis: function () { U.spis = true; var m = miejsca().filter(function (x) { return D.st.produkty.some(function (p) { return p.miejsce === x && p.stan === ''; }); })[0]; if (m) idz('miejsce', m); }, spisany: function (v) { U.spis = !!v; rysuj(); },
  ustporcje: function (v, w) { rob({ t: 'ust', k: 'porcje', v: Math.min(12, Math.max(1, D.st.ust.porcje + (+w))) }); },
  ustposilek: function (v) { var p = D.st.ust.posilki || 'sok', n = POSILKI.filter(function (m) { return (p.indexOf(m) >= 0) !== (m === v); }).join(''); if (!n) { dymek('Zostaw przynajmniej jeden posiłek.'); return; } rob({ t: 'ust', k: 'posilki', v: n }); },
  synchro: function () { synchro().then(function () { dymek(siec ? 'Nie udało się. Spróbuję ponownie sam.' : 'Zsynchronizowane.'); rysuj(); }); },
  panelrozlacz: function () { panel('rozlacz'); }, rozlacz: function () { D = { u: '', k: '', st: null, ops: [], kiedy: 0 }; localStorage.removeItem('planer'); U.panel = null; U.kod = ''; location.hash = ''; rysuj(); },
  zamknij: function () { U.panel = null; rysuj(); }
};
function krokIl(n) { var p = produkt(D.st, n), j = p ? p.j : 'szt.'; return { g: 100, ml: 250, kg: 0.5, l: 1 }[j] || 1; }
var F = {
  polacz: function () {
    var t = document.getElementById('kod').value.replace(/\s/g, ''), o; U.kod = t; U.blad = '';
    try { o = JSON.parse(atob(t.replace(/^PL1\./, '').replace(/-/g, '+').replace(/_/g, '/'))); } catch (x) {}
    if (!/^PL1\./.test(t) || !o || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(o.u) && !window.PLANER_TEST || !o.k) { U.blad = 'To nie jest pełny kod połączenia. Skopiuj go w całości, zaczyna się od PL1.'; rysuj(); return; }
    D.u = o.u; D.k = o.k; U.laczy = true; rysuj();
    synchro().then(function () { U.laczy = false; U.kod = ''; rysuj(); }, function (x) { U.laczy = false; U.blad = x.info; D.u = ''; D.k = ''; siec = ''; rysuj(); });
  },
  dopisz: function () { var n = U.nowe.trim(); if (!n) return; var p = D.st.produkty.filter(function (x) { return maly(x.n) === maly(n); })[0]; if (p) A.dorzuc(p.n); else panel('produkt', { n: n, zapas: true }); },
  rzecz: function () { var n = U.nowe.trim(); if (!n) return; var p = D.st.produkty.filter(function (x) { return maly(x.n) === maly(n); })[0]; if (p) { U.nowe = ''; dymek(p.n + ' jest już w miejscu: ' + p.miejsce + '.'); rysuj(); } else panel('produkt', { n: n, m: trasa()[1] }); },
  produkt: function () {
    function w(i) { return document.getElementById(i).value.trim(); }
    var n = w('p-n'), l = w('p-l'), v = U.panel.v; if (!n) return;
    if (produkt(D.st, n)) { dymek('Taki produkt już jest.'); return; }
    var op = [{ t: 'produkt', n: n, dzial: w('p-d'), miejsce: w('p-m'), licz: l.charAt(0) === 'J' ? 'stan' : 'sztuki', j: l === 'Na sztuki' ? 'szt.' : 'op.', stan: v.zapas ? '' : l.charAt(0) === 'J' ? 'Jest' : 1 }];
    if (v.zapas) op.push({ t: 'zapas', p: n, n: 1 });
    U.panel = null; U.nowe = ''; rob.apply(null, op); dymek(n + (v.zapas ? ' na liście i w bazie.' : ' dodane.'));
  }
};

// ---------- rysowanie ----------
function rysuj() {
  var ap = document.getElementById('app'), pn = document.getElementById('panel'), f = document.activeElement, id = f && f.id, s = null;
  try { s = [f.selectionStart, f.selectionEnd]; } catch (x) {}
  var ch = ap.querySelector('.chipy'), cx = ch ? ch.scrollLeft : 0, sp = pn.querySelector('.pan'), sy = sp ? sp.scrollTop : 0;
  if (!D.st) { ap.innerHTML = start(); pn.innerHTML = ''; }
  else { var t = trasa(); ap.innerHTML = (E[t[0]] || E[''])(t); pn.innerHTML = U.panel ? '<div class="tlo"' + a('zamknij') + '><section class="pan" role="dialog" aria-modal="true" data-a="nic">' + P[U.panel.n](U.panel.v) + '</section></div>' : ''; }
  document.body.style.overflow = U.panel ? 'hidden' : '';
  ch = ap.querySelector('.chipy'); if (ch) { ch.scrollLeft = cx; var o = ch.querySelector('.on'); if (o && (o.offsetLeft < cx || o.offsetLeft + o.offsetWidth > cx + ch.clientWidth)) ch.scrollLeft = o.offsetLeft - 16; }
  sp = pn.querySelector('.pan'); if (sp) sp.scrollTop = sy;
  if (id) { var n = document.getElementById(id); if (n && n !== f) { n.focus({ preventScroll: true }); if (s && s[0] !== null) try { n.setSelectionRange(s[0], s[1]); } catch (x) {} } }
}
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  var n = b.dataset.a; if (n === 'nic') return;
  if (A[n]) A[n](b.dataset.v, b.dataset.w);
});
document.addEventListener('submit', function (ev) { ev.preventDefault(); var f = F[ev.target.dataset.f]; if (f) f(); });
document.addEventListener('input', function (ev) { var i = ev.target.id; if (i === 'nowe') { U.nowe = ev.target.value; if (trasa()[0] === 'zakupy') rysuj(); } else if (i === 'szuk') { U.szuk = ev.target.value; rysuj(); } else if (i === 'kod') U.kod = ev.target.value; });
document.addEventListener('change', function (ev) { var i = ev.target.id; if (i === 'sort') { U.sort = ev.target.value; rysuj(); } else if (i === 'start') rob({ t: 'ust', k: 'start', v: ev.target.value }); });
document.addEventListener('error', function (ev) { var i = ev.target; if (i.tagName === 'IMG' && !/talerz/.test(i.src)) i.src = 'foto/talerz.jpg'; }, true);
document.addEventListener('visibilitychange', function () { if (!document.hidden && D.st) { rysuj(); synchro(); } });
window.addEventListener('online', function () { if (D.st) synchro(); });
setInterval(function () { if (!document.hidden && D.st) synchro(); }, 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
rysuj(); if (D.st) synchro();
})();
