'use strict';
// ---------- dane ----------
var D = { u: '', k: '', st: null, ops: [], kiedy: 0 };
try {
  D = Object.assign(D, JSON.parse(localStorage.getItem('planer') || '{}'));
} catch (x) {}
var siec = '',
  trwa = false,
  budzik = 0,
  sesja = 0, // zmienia się przy rozłączeniu i zmianie kodu; odpowiedzi ze starej sesji pomijamy
  przerwij = null;
// Zmiany, których skrypt sprzed wersji 2 nie zna i które by po cichu pominął
var NOWE = { zapiszprzepis: 1, notatka: 1, porcje: 1, paragon: 1, cofnij: 1 };
function nowySkrypt() {
  return D.wer >= 2;
}
var U = {
  panel: null,
  szuk: '',
  post: '',
  sort: 'razy',
  fil: { rodzaj: [], glowny: [], szybko: [] },
  nowe: '',
  na: [],
  spis: false,
  por: 0,
  kod: '',
  ile: {},
  notatka: null, // tekst „Po naszemu” wpisywany na ekranie po posiłku
  par: {}, // poprawki stanu przy paragonie
  kopia: {}, // dania odznaczone przy powtarzaniu tygodnia
  ed: null // przepis w edycji
};
function zapamietaj() {
  try {
    localStorage.setItem('planer', JSON.stringify(D));
  } catch (x) {
    dymek('Telefon nie zapisał zmian. Sprawdź wolne miejsce.');
  }
}
function dzis() {
  var t = new Date();
  return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())).toISOString().slice(0, 10);
}
function dt(d) {
  return new Date(Date.parse(d)).getUTCDay();
}
function dz(d) {
  return PEL[dt(d)] + ' ' + +d.slice(8) + ' ' + MIES[+d.slice(5, 7) - 1];
}
function duza(t) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function zakres(x, y) {
  return x === y
    ? +x.slice(8) + ' ' + MIES[+x.slice(5, 7) - 1]
    : x.slice(5, 7) === y.slice(5, 7)
      ? +x.slice(8) + '–' + +y.slice(8) + ' ' + MIES[+y.slice(5, 7) - 1]
      : +x.slice(8) + ' ' + MIES[+x.slice(5, 7) - 1] + ' – ' + +y.slice(8) + ' ' + MIES[+y.slice(5, 7) - 1];
}
function poczatek(d) {
  var s = { pt: 5, sob: 6, pon: 1 }[D.st.ust.start];
  if (s === undefined) s = 6;
  return dzienPlus(d, -((dt(d) - s + 7) % 7));
}
function tydzien(d) {
  var p = poczatek(d),
    t = [];
  for (var i = 0; i < 7; i++) t.push(dzienPlus(p, i));
  return t;
}
function posilki() {
  var p = POSILKI.filter(function (m) {
    return (D.st.ust.posilki || 'sok').indexOf(m) >= 0;
  });
  return p.length ? p : ['o'];
}

function rob() {
  if (
    [].some.call(arguments, function (op) {
      return NOWE[op.t] && !nowySkrypt();
    })
  ) {
    dymek('To zadziała po wgraniu nowego skryptu do arkusza. Szczegóły w Ustawieniach.');
    return false;
  }
  for (var i = 0; i < arguments.length; i++) {
    var op = arguments[i];
    op.dz = dzis();
    op.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    zastosuj(D.st, op);
    D.ops.push(op);
  }
  zapamietaj();
  rysuj();
  clearTimeout(budzik);
  budzik = setTimeout(synchro, 700);
  return true;
}
// Zmiana z możliwością cofnięcia w dymku
function robCofalnie(ops, tekst) {
  var przed = kopia(D.st);
  if (!rob.apply(null, ops)) return false;
  dymek(tekst, nowySkrypt() ? { napis: 'Cofnij', akcja: 'cofnij' } : null);
  U.cofka = roznica(przed, D.st);
  return true;
}
function synchro() {
  if (!D.u || trwa) return Promise.resolve();
  trwa = true;
  var ja = sesja;
  var wys = D.ops.slice(),
    stop = new AbortController(),
    t = setTimeout(function () {
      stop.abort();
    }, 40000);
  przerwij = function () {
    stop.abort();
  };
  return fetch(D.u, {
    method: 'POST',
    body: JSON.stringify({ klucz: D.k, ops: wys }),
    signal: stop.signal,
    redirect: 'follow',
    credentials: 'omit'
  })
    .then(function (r) {
      return r.text();
    })
    .then(function (t) {
      if (ja !== sesja) return;
      var o;
      try {
        o = JSON.parse(t);
      } catch (x) {
        throw { info: 'Arkusz nie odpowiada tak, jak powinien. Sprawdź we wdrożeniu, czy dostęp ma „Każdy”.' };
      }
      if (!o.ok)
        throw {
          info:
            o.blad === 'klucz'
              ? 'Klucz się nie zgadza. W Ustawieniach wybierz „Wklej nowy kod”.'
              : 'Arkusz zgłasza błąd: ' + o.blad
        };
      var id = {};
      wys.forEach(function (x) {
        id[x.id] = 1;
      });
      D.ops = D.ops.filter(function (x) {
        return !id[x.id];
      });
      var st = o.stan;
      D.ops.forEach(function (x) {
        zastosuj(st, x);
      });
      var zmiana = JSON.stringify(st) !== JSON.stringify(D.st) || siec;
      D.st = st;
      D.wer = o.wersja || 1;
      D.kiedy = Date.now();
      siec = '';
      zapamietaj();
      if (zmiana || trasa()[0] === 'ustawienia') rysuj();
    })
    .catch(function (x) {
      if (ja !== sesja) return;
      var n = x && x.info ? x.info : 'brak';
      if (n !== siec) {
        siec = n;
        rysuj();
      }
      if (x && x.info && !D.st) throw x;
      if (!D.st) throw { info: 'Nie mogę połączyć się z arkuszem. Sprawdź internet i spróbuj jeszcze raz.' };
    })
    .finally(function () {
      clearTimeout(t);
      if (ja !== sesja) return;
      trwa = false;
      if (D.ops.length && !siec) {
        clearTimeout(budzik);
        budzik = setTimeout(synchro, 300);
      }
    });
}

function nowaSesja() {
  sesja++;
  trwa = false;
  clearTimeout(budzik);
  if (przerwij) przerwij();
}
function odczytajKod(t) {
  var o;
  t = t.replace(/\s/g, '');
  if (!/^PL1\./.test(t)) return null;
  try {
    o = JSON.parse(atob(t.slice(4).replace(/-/g, '+').replace(/_/g, '/')));
  } catch (x) {
    return null;
  }
  var adres = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  return o && o.k && (adres.test(o.u) || window.PLANER_TEST) ? o : null;
}

// ---------- nawigacja ----------
var glebia = 0;
function trasa() {
  var c = location.hash.replace(/^#\/?/, '').split('/');
  try {
    return c.map(decodeURIComponent);
  } catch (x) {
    return [''];
  }
}
function idz() {
  var c = [].slice.call(arguments).map(encodeURIComponent).join('/');
  U.panel = null;
  if ('#/' + c === location.hash) {
    rysuj();
    return;
  }
  glebia++;
  location.hash = '/' + c;
}
function wroc(gdzie) {
  U.panel = null;
  if (glebia > 0) {
    glebia--;
    history.back();
  } else {
    location.replace('#/' + gdzie);
  }
}
window.addEventListener('hashchange', function () {
  U.panel = null;
  U.na = [];
  U.por = 0;
  U.notatka = null;
  U.ed = null;
  U.nowe = '';
  rysuj();
  window.scrollTo(0, 0);
});
