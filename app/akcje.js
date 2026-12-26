'use strict';
// ---------- akcje ----------
function nastepny(d, m) {
  var t = tydzien(d),
    pp = posilki(),
    i = t.indexOf(d) * pp.length + pp.indexOf(m);
  for (var j = i + 1; j < 7 * pp.length; j++) {
    var x = t[Math.floor(j / pp.length)],
      y = pp[j % pp.length];
    if (!D.st.plan[klucz(x, y)]) return [x, y];
  }
  return null;
}
function podmien(d, m, krok) {
  U.na = [];
  history.replaceState(null, '', '#/planuj/' + encodeURIComponent(d + '/' + m + (krok ? '/krok' : '')));
  rysuj();
  window.scrollTo(0, 0);
}
function krotko(d) {
  return KR[dt(d)] + ' ' + +d.slice(8);
}
function przelaczL(l, x) {
  var i = l.indexOf(x);
  if (i < 0) l.push(x);
  else l.splice(i, 1);
}
var A = {
  idz: function (v, w) {
    if (w === undefined) idz.apply(null, v ? [v] : []);
    else idz(v, w);
  },
  wroc: function (v) {
    wroc(v);
  },
  dzien: function (v) {
    history.replaceState(null, '', '#/dzien/' + v);
    rysuj();
  },
  miejsce: function (v) {
    U.nowe = '';
    history.replaceState(null, '', '#/miejsce/' + encodeURIComponent(v));
    rysuj();
    window.scrollTo(0, 0);
  },
  kroki: function (v) {
    var d = v < dzis() ? dzis() : v,
      t = tydzien(d),
      pp = posilki();
    for (var i = 0; i < 7; i++)
      if (t[i] >= dzis())
        for (var j = 0; j < pp.length; j++)
          if (!D.st.plan[klucz(t[i], pp[j])]) return idz('planuj', t[i] + '/' + pp[j] + '/krok');
    idz('planuj', d + '/' + pp[0] + '/krok');
  },
  krokdzien: function (v) {
    var pp = posilki(),
      m =
        pp.filter(function (x) {
          return !D.st.plan[klucz(v, x)];
        })[0] || pp[0];
    podmien(v, m, true);
  },
  krokposilek: function (v) {
    var x = trasa()[1].split('/');
    podmien(x[0], v, x[2] === 'krok');
  },
  cofnij: function () {
    var zm = U.cofka;
    U.cofka = null;
    if (zm && rob({ t: 'cofnij', zm: zm })) dymek('Cofnięte.');
  },
  odswiez: function () {
    location.reload();
  },
  // Przed wyborem dania dni tylko się zaznaczają. Gdy danie już jest w planie, zmiana zapisuje się od razu.
  na: function (v) {
    var x = trasa()[1].split('/'),
      z = zrodlo(klucz(x[0], x[1]));
    if (!z) {
      var zaj = D.st.plan[klucz(v, x[1])];
      if (zaj && zaj.ok) {
        dymek('Na ' + NAD[dt(v)] + ' jest już zrobiony posiłek, zostawiam go.');
        return;
      }
      przelaczL(U.na, v);
      rysuj();
      if (zaj && zaj.p && U.na.indexOf(v) >= 0) dymek('Na ' + NAD[dt(v)] + ' jest już: ' + zaj.p + '. Nowe danie je zastąpi.');
      return;
    }
    var w = D.st.plan[z],
      r = przepis(D.st, w.p),
      k = klucz(v, posilekZ(z)),
      q = D.st.plan[k];
    if (q && q.z === z) {
      if (q.ok) {
        dymek('Ta porcja jest już zjedzona. Najpierw cofnij „Zrobione”.');
        return;
      }
      robCofalnie([{ t: 'reszta', k: z, d: v, ok: false }], 'Zapisane. Na ' + NAD[dt(v)] + ' już nie gotujecie.');
      return;
    }
    if (r && r.dni && roznicaDni(dzienZ(z), v) > r.dni) {
      dymek(w.p + ' wytrzyma w lodówce ' + lm(r.dni, 'dzień', 'dni', 'dni') + '. Na ' + NAD[dt(v)] + ' nie wpisuję.');
      return;
    }
    if (q && q.ok) {
      dymek('Na ' + NAD[dt(v)] + ' jest już zrobiony posiłek, zostawiam go.');
      return;
    }
    var ops = [{ t: 'reszta', k: z, d: v, ok: true }];
    if (q) ops.unshift({ t: 'plan', k: k, p: null });
    robCofalnie(ops, 'Zapisane: ' + w.p + ' też na ' + NAD[dt(v)] + (q && q.p ? ', zamiast: ' + q.p : '') + '.');
  },
  wybierz: function (v) {
    var x = trasa()[1].split('/'),
      d = x[0],
      m = x[1],
      r = v ? przepis(D.st, v) : null,
      st = D.st.plan[klucz(d, m)];
    if (st && st.ok) {
      dymek('Ten posiłek jest już odhaczony. Najpierw cofnij „Zrobione”.');
      return;
    }
    if (v && st && st.p === v) {
      if (x[2] === 'krok') {
        var nn = nastepny(d, m);
        if (nn) podmien(nn[0], nn[1], true);
        else idz('zakupy');
      } else wroc('dzien/' + d);
      return;
    }
    var na = !v || (st && st.z) ? [] : (st && st.p ? wybraneNa(klucz(d, m)) : U.na).slice().sort(),
      za =
        r && r.dni
          ? na.filter(function (y) {
              return roznicaDni(d, y) > r.dni;
            })
          : [];
    na = na.filter(function (y) {
      return za.indexOf(y) < 0;
    });
    var zast = na.filter(function (y) {
      var q = D.st.plan[klucz(y, m)];
      return q && q.p && q.p !== v && q.z !== klucz(d, m);
    });
    if (st && st.p && !st.z) zast.unshift(d);
    var uwaga = za.length
      ? ' Wytrzyma w lodówce ' + lm(r.dni, 'dzień', 'dni', 'dni') + ', więc pomijam: ' + za.map(krotko).join(', ') + '.'
      : zast.length
        ? ' Zamiast: ' +
          zast
            .map(function (y) {
              return D.st.plan[klucz(y, m)].p + ' (' + krotko(y) + ')';
            })
            .join(', ') +
          '.'
        : '';
    var op = { t: 'plan', k: klucz(d, m), p: v, na: na };
    if (v && st && st.n) op.n = st.n;
    robCofalnie([op], (v ? v + ': ' + krotko(d) + '.' : 'Zapisane.') + uwaga);
    if (x[2] !== 'krok') {
      wroc('dzien/' + d);
      return;
    }
    var n = nastepny(d, m);
    if (n) podmien(n[0], n[1], true);
    else idz('zakupy');
  },
  wyczysc: function (v) {
    robCofalnie([{ t: 'plan', k: v, p: null }], 'Wyczyszczone.');
  },
  zrob: function (v) {
    var w = D.st.plan[v],
      ok = !w.ok;
    if (!ok) rob({ t: 'zrob', k: v, ok: false });
    else
      robCofalnie(
        [{ t: 'zrob', k: v, ok: true }],
        w.z
          ? 'Smacznego. Porcja zniknęła z lodówki.'
          : czyNowy(przepis(D.st, w.p))
            ? 'Zapisane. Zdecydujcie, czy przepis zostaje.'
            : 'Zapisane. Składniki odjęte z zapasów.'
      );
  },
  reszta: function (v) {
    var k = trasa()[1],
      x = D.st.plan[klucz(v, posilekZ(k))];
    if (x && x.z !== k && x.p) {
      dymek('Na ' + NAD[dt(v)] + ' jest już zaplanowane: ' + x.p + '.');
      return;
    }
    var r = przepis(D.st, D.st.plan[k].p);
    if (!(x && x.z === k) && r && r.dni && roznicaDni(dzienZ(k), v) > r.dni) {
      dymek(r.n + ' wytrzyma w lodówce ' + lm(r.dni, 'dzień', 'dni', 'dni') + '. Później lepiej zamrozić.');
      return;
    }
    rob({ t: 'reszta', k: k, d: v, ok: !(x && x.z === k) });
  },
  zostaje: function (v) {
    rob({ t: 'przepis', n: v, zostaje: true });
    dymek('Zostaje w bazie.');
  },
  usun: function (v) {
    robCofalnie([{ t: 'przepis', n: v, zostaje: false }], 'Usunięty. Nie będę go już podpowiadać.');
    wroc('');
  },
  mam: function (v) {
    rob({ t: 'mam', p: v, ok: !D.st.mam[v] });
  },
  jest: function (v) {
    rob({ t: 'stan', p: v, v: 'Jest' });
  },
  niema: function (v) {
    rob({ t: 'stan', p: v, v: 'Nie ma' });
  },
  kosz: function (v) {
    rob({ t: 'zapas', p: v, n: D.st.zapas[v] ? 0 : krokIl(v) });
  },
  dorzuc: function (v) {
    if (!D.st.zapas[v]) {
      U.nowe = '';
      rob({ t: 'zapas', p: v, n: krokIl(v) });
      dymek(v + ' na liście.');
    } else {
      U.nowe = '';
      panel('zapas', { n: v });
    }
  },
  panelzapas: function (v) {
    panel('zapas', { n: v });
  },
  ilezapas: function (v, w) {
    var s = krokIl(v);
    rob({ t: 'zapas', p: v, n: Math.max(s, zaokr(D.st.zapas[v] + w * s)) });
  },
  usunzapas: function (v) {
    U.panel = null;
    robCofalnie([{ t: 'zapas', p: v, n: 0 }], v + ': zapas zdjęty z listy.');
  },
  nowyprodukt: function (v) {
    panel('produkt', { n: v, zapas: true });
  },
  stan: function (v) {
    var p = produkt(D.st, v);
    rob({ t: 'stan', p: v, v: { Jest: 'Kończy się', 'Kończy się': 'Nie ma' }[p.stan] || 'Jest' });
  },
  sztuki: function (v, w) {
    var p = produkt(D.st, v),
      s = krokIl(v),
      n = typeof p.stan === 'number' ? p.stan : 0;
    rob({ t: 'stan', p: v, v: Math.max(0, zaokr(n + w * s)) });
  },
  koniec: function () {
    U.ile = {};
    panel('koniec');
  },
  ilekup: function (v, w) {
    var x = lista(D.st, dzis()).poz.filter(function (y) {
        return y.p === v;
      })[0],
      n = U.ile[v];
    if (n === undefined) n = x ? doDodania(D.st, x) : 0;
    U.ile[v] = Math.max(0, zaokr(n + w * krokIl(v)));
    rysuj();
  },
  koniecok: function () {
    var r = lista(D.st, dzis())
      .poz.filter(function (x) {
        return x.ok;
      })
      .map(function (x) {
        var n = doDodania(D.st, x);
        return { p: x.p, n: n === null ? null : U.ile[x.p] === undefined ? n : U.ile[x.p] };
      });
    U.panel = null;
    robCofalnie([{ t: 'koniec', rzeczy: r }], 'Dodane do inwentarza: ' + r.length + '.');
  },
  post: function (v) {
    U.post = v;
    rysuj();
  },
  panelfiltry: function () {
    panel('filtry');
  },
  filtr: function (v, w) {
    przelaczL(U.fil[v], w);
    rysuj();
  },
  czyscfiltry: function () {
    U.fil = { rodzaj: [], glowny: [], szybko: [] };
    rysuj();
  },
  porcje: function (v, w) {
    U.por = Math.max(1, +v + +w);
    rysuj();
  },
  paneldodaj: function (v) {
    panel('dodaj', { n: v, por: U.por && (przepis(D.st, v) || {}).przelicz !== false && nowySkrypt() ? U.por : 0 });
  },
  dodajdzien: function (v) {
    U.panel.v.d = v;
    rysuj();
  },
  dodajposilek: function (v) {
    var x = U.panel.v,
      d = x.d || dzis(),
      w = D.st.plan[klucz(d, v)];
    if (w && w.ok) {
      dymek('Ten posiłek jest już odhaczony.');
      return;
    }
    if (w && w.p && w.p !== x.n) {
      panel('zamien', { n: x.n, d: d, m: v, por: x.por, jest: w.p });
      return;
    }
    dodajDoPlanu(x.n, d, v, x.por);
  },
  zamien: function () {
    var x = U.panel.v;
    dodajDoPlanu(x.n, x.d, x.m, x.por);
  },
  porcjeposilku: function (k, w) {
    var n = Math.min(30, Math.max(1, (D.st.plan[k].n || D.st.ust.porcje) + +w));
    rob({ t: 'porcje', k: k, n: n === D.st.ust.porcje ? 0 : n });
  },
  panelpowtorz: function (v) {
    U.kopia = {};
    panel('powtorz', { d: v });
  },
  kopiaprzelacz: function (v) {
    U.kopia[v] = !U.kopia[v];
    rysuj();
  },
  powtorz: function () {
    var d = U.panel.v.d,
      ops = powtorz(D.st, dzienPlus(d, -7), d, dzis()).filter(function (o) {
        return !U.kopia[o.k];
      });
    U.panel = null;
    robCofalnie(ops, 'Zaplanowane: ' + lm(ops.length, 'danie', 'dania', 'dań') + '.');
  },
  panelparagon: function (v) {
    U.par = {};
    panel('paragon', { d: v });
  },
  parile: function (v, w) {
    var x = zParagonu(v);
    if (x) U.par[v] = Math.max(0, zaokr(stanZParagonu(x) + w * krokIl(v)));
    rysuj();
  },
  parstan: function (v) {
    var x = zParagonu(v);
    if (x) U.par[v] = { Jest: 'Kończy się', 'Kończy się': 'Nie ma' }[stanZParagonu(x)] || 'Jest';
    rysuj();
  },
  paragonok: function () {
    var z = paragonZ(U.panel.v.d);
    U.panel = null;
    if (!z) return rysuj();
    robCofalnie(
      [
        {
          t: 'paragon',
          d: z.d,
          rzeczy: z.poz.map(function (x) {
            return { p: x.p, v: stanZParagonu(x) };
          })
        }
      ],
      'Spisane: ' + lm(z.poz.length, 'produkt', 'produkty', 'produktów') + '.'
    );
  },
  paragonpomin: function () {
    var d = U.panel.v.d;
    U.panel = null;
    robCofalnie([{ t: 'paragon', d: d, rzeczy: [] }], 'Pominięty.');
  },
  pogotowe: function (v) {
    var r = przepis(D.st, v),
      n = U.notatka === null ? null : U.notatka.trim();
    if (r && n !== null && n !== r.nasze) rob({ t: 'notatka', n: v, v: n });
    wroc('');
  },
  panelnowykod: function () {
    panel('nowykod');
  },
  spis: function () {
    U.spis = true;
    var m = miejsca().filter(function (x) {
      return D.st.produkty.some(function (p) {
        return p.miejsce === x && p.stan === '';
      });
    })[0];
    if (m) idz('miejsce', m);
  },
  spisany: function (v) {
    U.spis = !!v;
    rysuj();
  },
  ustporcje: function (v, w) {
    rob({ t: 'ust', k: 'porcje', v: Math.min(12, Math.max(1, D.st.ust.porcje + +w)) });
  },
  ustposilek: function (v) {
    var p = D.st.ust.posilki || 'sok',
      n = POSILKI.filter(function (m) {
        return p.indexOf(m) >= 0 !== (m === v);
      }).join('');
    if (!n) {
      dymek('Zostaw przynajmniej jeden posiłek.');
      return;
    }
    rob({ t: 'ust', k: 'posilki', v: n });
  },
  synchro: function () {
    synchro().then(function () {
      dymek(siec ? 'Nie udało się. Spróbuję ponownie sam.' : 'Zsynchronizowane.');
      rysuj();
    });
  },
  panelrozlacz: function () {
    panel('rozlacz');
  },
  rozlacz: function () {
    nowaSesja();
    siec = '';
    D = { u: '', k: '', st: null, ops: [], kiedy: 0 };
    localStorage.removeItem('planer');
    U.panel = null;
    U.kod = '';
    location.hash = '';
    rysuj();
  },
  zamknij: function () {
    U.panel = null;
    rysuj();
  }
};
function dodajDoPlanu(n, d, m, por) {
  var op = { t: 'plan', k: klucz(d, m), p: n, na: [] };
  if (por && por !== D.st.ust.porcje) op.n = por;
  U.panel = null;
  robCofalnie([op], n + ': ' + PEL[dt(d)] + ', ' + MP[m][0].toLowerCase() + '.');
}
function zParagonu(n) {
  var z = paragonZ(U.panel.v.d);
  return (
    z &&
    z.poz.filter(function (x) {
      return x.p === n;
    })[0]
  );
}
function krokIl(n) {
  var p = produkt(D.st, n),
    j = p ? p.j : 'szt.';
  return { g: 100, ml: 250, kg: 0.5, l: 1 }[j] || 1;
}
var F = {
  polacz: function () {
    var t = document.getElementById('kod').value,
      o = odczytajKod(t);
    U.kod = t.trim();
    U.blad = '';
    if (!o) {
      U.blad = 'To nie jest pełny kod połączenia. Skopiuj go w całości, zaczyna się od PL1.';
      rysuj();
      return;
    }
    D.u = o.u;
    D.k = o.k;
    U.laczy = true;
    rysuj();
    synchro().then(
      function () {
        U.laczy = false;
        U.kod = '';
        rysuj();
      },
      function (x) {
        U.laczy = false;
        U.blad = x.info;
        D.u = '';
        D.k = '';
        siec = '';
        rysuj();
      }
    );
  },
  // Nowy klucz albo nowe wdrożenie. Kolejka zmian zostaje, a gdy kod nie działa, wraca poprzedni.
  nowykod: function () {
    var o = odczytajKod(document.getElementById('nowykod').value),
      stary = { u: D.u, k: D.k };
    if (U.laczy) return;
    if (!o) {
      dymek('To nie jest pełny kod połączenia. Zaczyna się od PL1.');
      return;
    }
    nowaSesja();
    D.u = o.u;
    D.k = o.k;
    U.laczy = true;
    rysuj();
    synchro().then(function () {
      U.laczy = false;
      if (siec) {
        D.u = stary.u;
        D.k = stary.k;
        zapamietaj();
        dymek(siec === 'brak' ? 'Nie mogę sprawdzić kodu bez internetu.' : 'Ten kod nie działa. Zostaje poprzedni.');
      } else {
        U.panel = null;
        dymek('Połączone.');
      }
      rysuj();
    });
  },
  dopisz: function () {
    var n = U.nowe.trim();
    if (!n) return;
    var p = D.st.produkty.filter(function (x) {
      return maly(x.n) === maly(n);
    })[0];
    if (p) A.dorzuc(p.n);
    else panel('produkt', { n: n, zapas: true });
  },
  rzecz: function () {
    var n = U.nowe.trim();
    if (!n) return;
    var p = D.st.produkty.filter(function (x) {
      return maly(x.n) === maly(n);
    })[0];
    if (p) {
      U.nowe = '';
      dymek(p.n + ' jest już w miejscu: ' + p.miejsce + '.');
      rysuj();
    } else panel('produkt', { n: n, m: trasa()[1] });
  },
  produkt: function () {
    function w(i) {
      return document.getElementById(i).value.trim();
    }
    var n = w('p-n'),
      l = w('p-l'),
      v = U.panel.v;
    if (!n) return;
    if (produkt(D.st, n)) {
      dymek('Taki produkt już jest.');
      return;
    }
    var op = [
      {
        t: 'produkt',
        n: n,
        dzial: w('p-d'),
        miejsce: w('p-m'),
        licz: l.charAt(0) === 'J' ? 'stan' : 'sztuki',
        j: l === 'Na sztuki' ? 'szt.' : 'op.',
        stan: v.zapas || v.edycja !== undefined ? '' : l.charAt(0) === 'J' ? 'Jest' : 1
      }
    ];
    if (v.zapas) op.push({ t: 'zapas', p: n, n: 1 });
    U.panel = null;
    U.nowe = '';
    if (v.edycja !== undefined && U.ed) U.ed.sk[v.edycja].p = n;
    rob.apply(null, op);
    dymek(n + (v.zapas ? ' na liście i w bazie.' : v.edycja !== undefined ? ' w bazie. Możesz zapisać przepis.' : ' dodane.'));
  }
};
