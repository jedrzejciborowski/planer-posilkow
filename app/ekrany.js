'use strict';
// ---------- drobne części ----------
function gora(t, prawo, wstecz) {
  return (
    '<header class="gl' +
    (wstecz !== undefined ? ' maly' : '') +
    '">' +
    (wstecz !== undefined ? '<button class="kolko" aria-label="Wróć"' + a('wroc', wstecz) + '>' + ik('lewo') + '</button>' : '') +
    '<h1>' +
    t +
    '</h1>' +
    (prawo || '') +
    '</header>'
  );
}
function stanSieci() {
  return siec
    ? '<button class="siec"' +
        a('idz', 'ustawienia') +
        '>' +
        (siec === 'brak' ? 'Bez zasięgu' : 'Sprawdź połączenie') +
        '</button>'
    : '';
}
function nav(ja) {
  var ile = lista(D.st, dzis()).poz.filter(function (x) {
    return !x.ok;
  }).length;
  return (
    '<nav class="nav" aria-label="Główne"><div>' +
    [
      ['zakupy', 'Zakupy', 'kosz'],
      ['przepisy', 'Przepisy', 'ksi'],
      ['', 'Planer', 'kal'],
      ['inwentarz', 'Inwentarz', 'dom'],
      ['ustawienia', 'Ustawienia', 'ust']
    ]
      .map(function (n) {
        var o = n[0] === ja;
        return (
          '<button class="' +
          (n[0] === '' ? 'sr' : '') +
          on(o) +
          '"' +
          (o ? ' aria-current="page"' : '') +
          a('idz', n[0]) +
          '>' +
          (n[0] === '' ? '<i>' + ik('kal', 26) + '</i>' : ik(n[2])) +
          n[1] +
          (n[0] === 'zakupy' && ile ? '<u>' + ile + '</u>' : '') +
          '</button>'
        );
      })
      .join('') +
    '</div></nav>'
  );
}
// Dom bez tego, co zajęły inne zaplanowane dania. Liczone raz na jedno rysowanie ekranu.
var podreczne = {};
function wolneDla(n) {
  return (podreczne[n] = podreczne[n] || poPlanie(D.st, dzis(), '', n));
}
function znak(n, st) {
  st = st || wolneDla(n);
  var b = braki(st, n),
    k = konczySie(st, n);
  return b.brak
    ? '<span class="zn d">Dokup ' + b.brak + '</span>'
    : b.niewiem
      ? '<span class="zn q">Sprawdź ' + b.niewiem + '</span>'
      : k
        ? '<span class="zn d">Kończy się ' + k + '</span>'
        : '<span class="zn m">Macie wszystko</span>';
}
function maciewszystko(n) {
  var b = braki(wolneDla(n), n);
  return !b.brak && !b.niewiem && !konczySie(D.st, n);
}
function kiedyOst(r) {
  if (!r.razy) return czyNowy(r) ? 'nowość' : '';
  var d = r.ostatnio ? roznicaDni(r.ostatnio, dzis()) : null;
  return d === null ? '' : d <= 0 ? 'dzisiaj' : d === 1 ? 'wczoraj' : lm(d, 'dzień', 'dni', 'dni') + ' temu';
}
function krokD(n, v, kto) {
  return (
    '<span class="krok"><button aria-label="' +
    e(n) +
    ': mniej"' +
    a(kto, n, -1) +
    '>−</button><b>' +
    v +
    '</b><button aria-label="' +
    e(n) +
    ': więcej"' +
    a(kto, n, 1) +
    '>+</button></span>'
  );
}
function rzecz(p, kosz) {
  var k = typeof p.stan === 'number' || (p.licz === 'sztuki' && p.stan === ''),
    kl = { Jest: 'j', 'Kończy się': 'k', 'Nie ma': 'n' }[p.stan] || 'q',
    nl = !!D.st.zapas[p.n];
  return (
    '<div class="rz"><span class="t"><b>' +
    e(p.n) +
    '</b><small>' +
    (nl ? 'na liście zakupów' : e(p.dzial)) +
    '</small></span>' +
    (kosz
      ? '<button class="kosz' +
        on(nl) +
        '" aria-pressed="' +
        nl +
        '" aria-label="' +
        e(p.n) +
        ': lista zakupów"' +
        a('kosz', p.n) +
        '>' +
        ik('kosz', 21) +
        '</button>'
      : '') +
    (k
      ? krokD(p.n, p.stan === '' ? '?' : li(p.stan) + ' ' + e(p.j), 'sztuki')
      : '<button class="stan st-' + kl + '"' + a('stan', p.n) + '>' + (p.stan === '' ? 'Zaznacz' : e(p.stan)) + '</button>') +
    '</div>'
  );
}
// kropki: true pokazuje wszystkie posiłki dnia, 's', 'o' albo 'k' tylko jeden
function dniPasek(dni, kto, wyb, kropki) {
  return (
    '<div class="dni">' +
    dni
      .map(function (d) {
        var o = typeof wyb === 'string' ? wyb === d : wyb.indexOf(d) >= 0;
        return (
          '<button class="' +
          on(o) +
          (d === dzis() ? ' dz' : '') +
          '" aria-pressed="' +
          o +
          '" aria-label="' +
          dz(d) +
          '"' +
          a(kto, d) +
          '><span>' +
          KR[dt(d)] +
          '</span><b>' +
          +d.slice(8) +
          '</b>' +
          (kropki
            ? '<span class="kr">' +
              (kropki === true ? posilki() : [kropki])
                .map(function (m) {
                  return '<i class="' + (D.st.plan[klucz(d, m)] ? 'p' : '') + '"></i>';
                })
                .join('') +
              '</span>'
            : '') +
          '</button>'
        );
      })
      .join('') +
    '</div>'
  );
}
function dymek(t, guzik) {
  var d = document.getElementById('dymek');
  d.innerHTML = '<span>' + e(t) + '</span>' + (guzik ? '<button' + a(guzik.akcja) + '>' + e(guzik.napis) + '</button>' : '');
  d.classList.add('on');
  clearTimeout(dymek.t);
  dymek.t = setTimeout(
    function () {
      d.classList.remove('on');
      d.innerHTML = '';
    },
    guzik ? 6000 : 3600
  );
}

// ---------- ekrany ----------
var E = {};
function przelacz(ja) {
  return (
    '<div class="tabs">' +
    [
      ['', 'Dzień'],
      ['tydzien', 'Cały tydzień']
    ]
      .map(function (x) {
        return '<button class="' + on(x[0] === ja) + '"' + a('idz', x[0]) + '>' + x[1] + '</button>';
      })
      .join('') +
    '</div>'
  );
}
function tydzStrzalki(d, gdzie) {
  return (
    '<div class="rz"><button class="kolko" aria-label="Poprzedni tydzień"' +
    a('idz', gdzie, dzienPlus(d, -7)) +
    '>' +
    ik('lewo') +
    '</button><span class="t" style="text-align:center"><b>' +
    zakres(tydzien(d)[0], tydzien(d)[6]) +
    '</b></span><button class="kolko" aria-label="Następny tydzień"' +
    a('idz', gdzie, dzienPlus(d, 7)) +
    '>' +
    ik('prawo') +
    '</button></div>'
  );
}
E[''] = E.dzien = function (t) {
  var d = /^\d{4}/.test(t[1] || '') ? t[1] : dzis();
  var h = gora('Planer', stanSieci()) + przelacz('') + tydzStrzalki(d, 'dzien') + dniPasek(tydzien(d), 'dzien', d, true);
  h +=
    '<section class="cieplo"><h2 style="font-size:20px;padding:0 4px">' +
    (d === dzis() ? 'Dziś, ' + dz(d) : duza(dz(d))) +
    '</h2>' +
    posilki()
      .map(function (m) {
        var k = klucz(d, m),
          w = D.st.plan[k];
        if (!w || !w.p)
          return (
            '<div class="pos pusty rz"><span class="t"><small class="c-' +
            m +
            '"><b>' +
            MP[m][0] +
            '</b></small><span>' +
            (w ? 'Nic nie planujemy' : 'Jeszcze bez planu') +
            '</span></span><button class="j b"' +
            a('idz', 'planuj', d + '/' + m) +
            '>Dodaj</button></div>'
          );
        var r = przepis(D.st, w.p),
          por = porcjeZ(D.st, k).map(dzienZ),
          kiedy = w.z
            ? dzienZ(w.z) === d
              ? 'gotowe wcześniej'
              : 'gotowe ' + ZD[dt(dzienZ(w.z))]
            : por.length
              ? 'też na ' +
                por
                  .map(function (x) {
                    return NAD[dt(x)];
                  })
                  .join(' i ')
              : r
                ? r.czas + ' min'
                : '';
        return (
          '<div class="pos rz">' +
          foto(w.p) +
          '<div class="t"><small class="c-' +
          m +
          '"><b>' +
          MP[m][0] +
          '</b>, ' +
          kiedy +
          (w.n ? ', ' + lm(w.n, 'porcja', 'porcje', 'porcji') : '') +
          '</small><button style="text-align:left"' +
          a('idz', 'przepis', w.p) +
          '><b>' +
          e(w.p) +
          '</b></button>' +
          (w.ok
            ? w.z
              ? ''
              : '<button class="lk cz" style="align-self:flex-start"' +
                a('idz', 'po', k) +
                '>' +
                (czyNowy(r) ? 'Nowość: zostaje?' : 'Popraw zużycie') +
                '</button>'
            : '<button class="lk" style="align-self:flex-start"' + a('idz', 'planuj', d + '/' + m) + '>Zmień</button>') +
          '</div><button class="pt' +
          on(w.ok) +
          '" aria-pressed="' +
          !!w.ok +
          '" aria-label="Zrobione: ' +
          MP[m][0] +
          '"' +
          a('zrob', k) +
          '>' +
          ik('ptak', 24) +
          '</button></div>'
        );
      })
      .join('') +
    '</section>';
  return h + '<button class="g"' + a('kroki', d) + '>Zaplanuj tydzień krok po kroku</button>' + nav('');
};
E.tydzien = function (t) {
  var d = /^\d{4}/.test(t[1] || '') ? t[1] : dzis(),
    pp = posilki(),
    st = 'style="grid-template-columns:44px repeat(' + pp.length + ',minmax(0,1fr))"',
    tla = { s: '#ffecc2', o: '#ffdccf', k: '#e6ddfa' };
  return (
    gora('Planer', stanSieci()) +
    przelacz('tydzien') +
    tydzStrzalki(d, 'tydzien') +
    '<section class="karta" style="padding:10px 8px"><div class="tyg" ' +
    st +
    '><span></span>' +
    pp
      .map(function (m) {
        return '<span class="nl c-' + m + '" style="background:' + tla[m] + '">' + MP[m][0] + '</span>';
      })
      .join('') +
    '</div>' +
    tydzien(d)
      .map(function (x) {
        return (
          '<div class="tyg' +
          (x === dzis() ? ' dz' : '') +
          '" ' +
          st +
          '><span style="align-self:center" class="sz">' +
          KR[dt(x)] +
          '<br><b style="font-size:18px;color:var(--tekst)">' +
          +x.slice(8) +
          '</b></span>' +
          pp
            .map(function (m) {
              var k = klucz(x, m),
                w = D.st.plan[k],
                il = w && w.p ? porcjeZ(D.st, k).length : 0;
              if (!w || !w.p)
                return (
                  '<button' +
                  a('idz', 'planuj', x + '/' + m) +
                  '><span class="pu"></span><span class="sz" style="font-size:13px">' +
                  (w ? 'Wolne' : 'Dodaj') +
                  '</span></button>'
                );
              return (
                '<button class="' +
                (w.ok ? 'ok' : '') +
                '"' +
                a('idz', 'dzien', x) +
                '>' +
                foto(w.p) +
                (w.z
                  ? '<em>' + (dzienZ(w.z) === x ? 'gotowe' : ZD[dt(dzienZ(w.z))]) + '</em>'
                  : il
                    ? '<em>na ' + lm(il + 1, 'raz', 'razy', 'razy') + '</em>'
                    : '') +
                '<span>' +
                e(w.p) +
                '</span></button>'
              );
            })
            .join('') +
          '</div>'
        );
      })
      .join('') +
    '</section>' +
    (powtorz(D.st, dzienPlus(tydzien(d)[0], -7), tydzien(d)[0], dzis()).length
      ? '<button class="j b"' + a('panelpowtorz', tydzien(d)[0]) + '>Powtórz poprzedni tydzień</button>'
      : '') +
    '<button class="g"' +
    a('kroki', d) +
    '>Zaplanuj tydzień krok po kroku</button>' +
    nav('')
  );
};
function kandydaci(d, m) {
  var tyg = tydzien(d),
    dom = poPlanie(D.st, dzis(), klucz(d, m)),
    uzyte = {};
  tyg.forEach(function (x) {
    posilki().forEach(function (y) {
      var w = D.st.plan[klucz(x, y)];
      if (w && w.p && !(x === d && y === m)) uzyte[w.p] = uzyte[w.p] || x;
    });
  });
  return D.st.przepisy
    .filter(function (r) {
      return r.status !== 'usunięty' && r.m.indexOf(m) >= 0;
    })
    .map(function (r) {
      var b = braki(dom, r.n),
        pr = r.ratuje ? produkt(D.st, r.ratuje) : null,
        rat = pr && pr.stan === 'Kończy się';
      return {
        r: r,
        dom: dom,
        juz: uzyte[r.n],
        rat: rat,
        waga:
          (uzyte[r.n] ? 1000 : 0) +
          (rat ? -30 : 0) +
          b.brak * 10 +
          b.niewiem * 3 -
          Math.min(r.razy, 12) * 0.5 -
          (r.ostatnio ? Math.min(roznicaDni(r.ostatnio, dzis()), 30) * 0.1 : 1)
      };
    })
    .sort(function (x, y) {
      return x.waga - y.waga || x.r.n.localeCompare(y.r.n, 'pl');
    });
}
// Posiłek, z którego są porcje: on sam albo ten, przy którym były gotowane
function zrodlo(k) {
  var w = D.st.plan[k];
  return w && w.p ? w.z || k : '';
}
function wybraneNa(k) {
  var z = zrodlo(k);
  return z ? porcjeZ(D.st, z).map(dzienZ) : U.na;
}
E.planuj = function (t) {
  var x = (t[1] || dzis() + '/o').split('/'),
    d = x[0],
    m = x[1],
    krok = x[2] === 'krok',
    dni = tydzien(d),
    nr = dni.indexOf(d),
    w = D.st.plan[klucz(d, m)],
    zr = zrodlo(klucz(d, m)),
    wyb = wybraneNa(klucz(d, m));
  var na = [1, 2, 3, 4, 5, 6].map(function (i) {
      return dzienPlus(d, i);
    }),
    max = wyb.length
      ? Math.max.apply(
          null,
          wyb.map(function (y) {
            return roznicaDni(zr ? dzienZ(zr) : d, y);
          })
        )
      : 0;
  var h =
    gora(duza(dz(d)), '', '') +
    (krok
      ? '<p class="sz" style="margin-top:-12px;padding-left:56px">Dzień ' +
        (nr + 1) +
        ' z 7</p>' +
        dniPasek(dni, 'krokdzien', d, true)
      : '');
  h +=
    '<section class="cieplo" style="padding:10px;display:grid;gap:8px;grid-template-columns:repeat(' +
    posilki().length +
    ',minmax(0,1fr))">' +
    posilki()
      .map(function (y) {
        var v = D.st.plan[klucz(d, y)];
        return (
          '<button class="tyg" style="display:flex;flex-direction:column;gap:5px;background:#fff6f0;padding:6px;border:2px solid ' +
          (y === m ? 'var(--sliwka)' : 'transparent') +
          '" aria-pressed="' +
          (y === m) +
          '"' +
          a('krokposilek', y) +
          '><b class="c-' +
          y +
          '" style="font-weight:600">' +
          MP[y][0] +
          '</b>' +
          (v && v.p ? foto(v.p) : '<span class="pu" style="display:block"></span>') +
          '<span style="height:30px;overflow:hidden">' +
          (v ? (v.z ? 'Gotowe ' + ZD[dt(dzienZ(v.z))] : e(v.p) || 'Wolne') : 'Wybierz') +
          '</span></button>'
        );
      })
      .join('') +
    '</section>';
  h +=
    '<div class="rz"><h2 style="flex:1;font-size:19px">Co na ' +
    MP[m][1] +
    '?</h2>' +
    (w ? '<button class="lk"' + a('wyczysc', klucz(d, m)) + '>Wyczyść</button>' : '') +
    '<button class="j b"' +
    a('wybierz', '') +
    '>Nic</button></div>';
  h +=
    '<section class="zolta" style="padding:10px"><div class="rz" style="padding:0 6px 8px"><b style="flex:1">' +
    (w && w.z
      ? 'Gotowane ' +
        (dzienZ(w.z) === d ? 'wcześniej' : (dt(dzienZ(w.z)) === 2 ? 'we ' : 'w ') + NAD[dt(dzienZ(w.z))]) +
        ', też na:'
      : 'Gotuję też na:') +
    '</b><span style="font-size:14px">' +
    (!wyb.length ? 'tylko ten dzień' : max > 3 ? 'później niż 3 dni: zamroź' : 'porcji razy ' + (wyb.length + 1)) +
    '</span></div>' +
    dniPasek(na, 'na', wyb, m) +
    '</section>';
  // Goście: porcje tylko dla tego posiłku. Porcję z innego dnia zmienia się tam, gdzie się gotuje.
  if (w && w.p && !w.z && !w.ok && (przepis(D.st, w.p) || {}).przelicz !== false && nowySkrypt())
    h +=
      '<section class="karta rz"><span class="t"><b>Porcji na ten posiłek</b><small>' +
      (w.n ? 'zwykle ' + D.st.ust.porcje : 'tyle co zawsze') +
      '</small></span>' +
      krokD(klucz(d, m), w.n || D.st.ust.porcje, 'porcjeposilku') +
      '</section>';
  h +=
    kandydaci(d, m)
      .map(function (c) {
        var r = c.r;
        return (
          '<button class="danie rz' +
          on(w && w.p === r.n) +
          '"' +
          a('wybierz', r.n) +
          '>' +
          foto(r.n) +
          '<span class="t"><b>' +
          e(r.n) +
          '</b><span class="zl">' +
          (c.juz
            ? '<span class="zn q">Już jest: ' + KR[dt(c.juz)] + '</span>'
            : c.rat
              ? '<span class="zn d">Ratuje: ' + e(r.ratuje.toLowerCase()) + '</span>'
              : znak(r.n, c.dom)) +
          '<small>' +
          r.czas +
          ' min' +
          (kiedyOst(r) ? ', ' + kiedyOst(r) : '') +
          '</small></span></span></button>'
        );
      })
      .join('') || '<p class="sz">Nie macie jeszcze przepisu na ' + MP[m][1] + '.</p>';
  if (krok)
    h +=
      '<div style="height:10px"></div><div class="stopka">' +
      (nr < 6
        ? '<button class="g"' + a('krokdzien', dni[nr + 1]) + '>Dalej: ' + PEL[dt(dni[nr + 1])] + '</button>'
        : '<button class="g"' + a('idz', 'zakupy') + '>Zobacz listę zakupów</button>') +
      '</div>';
  return h;
};
function ilosci(il) {
  return Object.keys(il)
    .map(function (j) {
      var v = kuchennie(il[j], j);
      return j === 'g' && v >= 1000 ? li(v / 1000) + ' kg' : j === 'ml' && v >= 1000 ? li(v / 1000) + ' l' : zj(v, j);
    })
    .join(' i ');
}
// Na liście pokazujemy całe opakowania, a dokładną ilość drobnym drukiem
function naListe(x) {
  var pr = produkt(D.st, x.p),
    n = naPolke(D.st, x),
    v = pr && n.il[pr.j],
    il = n.il,
    uw = Object.keys(n.drobne).length ? ilosci(n.drobne) : '';
  if (v && /^(szt|op)/.test(pr.j)) {
    il[pr.j] = Math.max(1, Math.ceil(v - 0.02));
    if (pr.op && (v !== il[pr.j] || !x.zapas) && (pr.op[1] === 'g' || pr.op[1] === 'ml')) {
      var w = {};
      w[pr.op[1]] = v * pr.op[0];
      uw = ilosci(w);
    }
  }
  return [ilosci(il), uw];
}
E.zakupy = function () {
  var L = lista(D.st, dzis()),
    wz = L.poz.filter(function (x) {
      return x.ok;
    }).length,
    il = L.poz.length,
    gr = {};
  L.poz.forEach(function (x) {
    (gr[x.dzial] = gr[x.dzial] || []).push(x);
  });
  var kol = D.st.dzialy.concat(
    Object.keys(gr).filter(function (g) {
      return D.st.dzialy.indexOf(g) < 0;
    })
  );
  var h = gora('Zakupy', stanSieci() || (L.od ? '<span class="sz">' + zakres(L.od, L.do) + '</span>' : ''));
  if (il)
    h +=
      '<section class="cieplo"><div class="rz"><span class="t"><span><b style="font-size:34px;font-weight:700">' +
      (il - wz) +
      '</b> <span class="sz" style="color:#6b5160">do kupienia, mam ' +
      wz +
      '</span></span></span><button class="g sr"' +
      (wz ? '' : ' disabled') +
      a('koniec') +
      '>Kupione</button></div><div class="pasek" style="margin-top:8px"><i style="width:' +
      Math.round((100 * wz) / il) +
      '%"></i></div></section>';
  else
    h +=
      '<section class="cieplo"><h2 style="font-size:19px">Lista jest pusta</h2><p style="margin:4px 0 14px">Zaplanuj posiłki, a brakujące składniki pojawią się tu same. Możesz też dopisać coś ręcznie niżej.</p><button class="g"' +
      a('kroki', dzis()) +
      '>Zaplanuj tydzień</button></section>';
  if (L.sprawdz.length)
    h +=
      '<section class="zolta"><h2>Sprawdź w szafce</h2><div class="lista">' +
      L.sprawdz
        .map(function (x) {
          return (
            '<div class="rz" style="border-color:#f2dcab"><span class="t"><b>' +
            e(x.p) +
            '</b><small style="color:inherit">' +
            e(x.dla.join(', ')) +
            '</small></span><button class="j b" style="padding:0 12px"' +
            a('jest', x.p) +
            '>Mamy</button><button class="j b" style="padding:0 12px"' +
            a('niema', x.p) +
            '>Kupić</button></div>'
          );
        })
        .join('') +
      '</div></section>';
  kol.forEach(function (g, i) {
    if (!gr[g]) return;
    h +=
      '<section class="karta"><h2 style="font-size:15px;display:flex;align-items:center;gap:10px"><i class="kr2" style="background:' +
      KOLD[i % KOLD.length] +
      '"></i>' +
      e(g) +
      '</h2><div class="lista">' +
      gr[g]
        .sort(function (x, y) {
          return x.p.localeCompare(y.p, 'pl');
        })
        .map(function (x) {
          var nl = naListe(x);
          return (
            '<div class="rz"><button class="poz rz' +
            on(x.ok) +
            '" style="flex:1;min-width:0;min-height:46px" aria-pressed="' +
            x.ok +
            '"' +
            a('mam', x.p) +
            '><span class="kw">' +
            (x.ok ? ik('ptak', 18) : '') +
            '</span><span class="t"><b>' +
            e(x.p) +
            '</b><small>' +
            e((nl[1] ? [nl[1]] : []).concat(x.dla).join(', ')) +
            '</small></span><span class="il">' +
            e(nl[0]) +
            '</span></button>' +
            (x.zapas && !x.ok
              ? '<button class="kosz" aria-label="Zmień zapas: ' +
                e(x.p) +
                '"' +
                a('panelzapas', x.p) +
                '>' +
                ik('ust', 19) +
                '</button>'
              : '') +
            '</div>'
          );
        })
        .join('') +
      '</div></section>';
  });
  if (L.konczy.length)
    h +=
      '<section class="karta"><h2 style="font-size:15px">Kończy się w domu, dorzucić?</h2><div class="chipy zaw" style="margin-top:10px">' +
      L.konczy
        .map(function (n) {
          return '<button class="j"' + a('kosz', n) + '>+ ' + e(n) + '</button>';
        })
        .join('') +
      '</div></section>';
  var q = maly(U.nowe.trim()),
    tr =
      q.length > 1
        ? D.st.produkty
            .filter(function (p) {
              return maly(p.n).indexOf(q) >= 0;
            })
            .slice(0, 5)
        : [];
  h +=
    '<div class="dopisz">' +
    (q.length > 1
      ? '<section class="podp"><b>Z Waszej bazy, na zapas</b><div class="lista">' +
        tr
          .map(function (p) {
            var n = D.st.zapas[p.n],
              s =
                p.stan === ''
                  ? 'nie wiem, czy jest'
                  : typeof p.stan === 'number'
                    ? 'w domu: ' + li(p.stan) + ' ' + p.j
                    : p.stan.toLowerCase();
            return (
              '<button class="rz"' +
              a('dorzuc', p.n) +
              '><span class="t"><b>' +
              e(p.n) +
              '</b><small>' +
              e(p.dzial) +
              ', ' +
              e(s) +
              '</small></span><span class="zn ' +
              (n ? 'm' : 'q') +
              '" style="align-self:center;padding:8px 12px">' +
              (n ? 'Na liście' : '+ Dodaj') +
              '</span></button>'
            );
          })
          .join('') +
        '<button class="lk cz" style="text-align:left;text-decoration:none;font-size:16px"' +
        a('nowyprodukt', U.nowe.trim()) +
        '>Nowy produkt: „' +
        e(U.nowe.trim()) +
        '”</button></div></section>'
      : '') +
    '<form data-f="dopisz"><input id="nowe" class="pole" autocomplete="off" enterkeyhint="done" aria-label="Dopisz do listy" placeholder="Dopisz, np. kurczak" value="' +
    e(U.nowe) +
    '"></form></div>';
  return h + nav('zakupy');
};
E.przepisy = function () {
  var q = maly(U.szuk.trim()),
    F = U.fil,
    w = D.st.przepisy.filter(function (r) {
      if (r.status === 'usunięty' || (U.post && r.m.indexOf(U.post) < 0)) return false;
      if ((F.rodzaj.length && F.rodzaj.indexOf(r.rodzaj) < 0) || (F.glowny.length && F.glowny.indexOf(r.glowny) < 0))
        return false;
      if (F.szybko.indexOf('Do 30 minut') >= 0 && r.czas > 30) return false;
      if (F.szybko.indexOf('Macie wszystko') >= 0) {
        if (!maciewszystko(r.n)) return false;
      }
      return (
        !q ||
        maly(
          r.n +
            ' ' +
            (D.st.skladniki[r.n] || [])
              .map(function (s) {
                return s.p;
              })
              .join(' ')
        ).indexOf(q) >= 0
      );
    }),
    por = {
      razy: function (x, y) {
        return y.razy - x.razy;
      },
      czas: function (x, y) {
        return x.czas - y.czas;
      },
      az: function () {
        return 0;
      },
      dawno: function (x, y) {
        var i = x.ostatnio || '9',
          j = y.ostatnio || '9';
        return i === j ? 0 : i < j ? -1 : 1;
      },
      mamy: function (x, y) {
        var i = braki(wolneDla(x.n), x.n),
          j = braki(wolneDla(y.n), y.n);
        return i.brak * 10 + i.niewiem - j.brak * 10 - j.niewiem;
      }
    };
  w.sort(function (x, y) {
    return por[U.sort](x, y) || x.n.localeCompare(y.n, 'pl');
  });
  var il = F.rodzaj.length + F.glowny.length + F.szybko.length;
  return (
    gora(
      'Przepisy',
      (stanSieci() || '<span class="sz">' + w.length + '</span>') +
        '<button class="kolko" aria-label="Dodaj przepis"' +
        a('nowyprzepis') +
        '>' +
        ik('plus') +
        '</button>'
    ) +
    '<input id="szuk" class="pole" type="search" aria-label="Szukaj" placeholder="Szukaj dania lub składnika" value="' +
    e(U.szuk) +
    '">' +
    '<div class="tabs">' +
    [
      ['', 'Wszystko'],
      ['s', 'Śniadania'],
      ['o', 'Obiady'],
      ['k', 'Kolacje']
    ]
      .map(function (x) {
        return (
          '<button class="' +
          on(U.post === x[0]) +
          '" aria-pressed="' +
          (U.post === x[0]) +
          '"' +
          a('post', x[0]) +
          '>' +
          x[1] +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    '<div class="rz"><select id="sort" class="pole" aria-label="Sortowanie">' +
    [
      ['razy', 'Najczęściej robione'],
      ['dawno', 'Dawno nie było'],
      ['mamy', 'Najmniej do dokupienia'],
      ['czas', 'Najszybsze'],
      ['az', 'Alfabetycznie']
    ]
      .map(function (x) {
        return '<option value="' + x[0] + '"' + (U.sort === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
      })
      .join('') +
    '</select><button class="chip' +
    on(il) +
    '"' +
    a('panelfiltry') +
    '>Filtry' +
    (il ? ': ' + il : '') +
    '</button></div>' +
    (w
      .map(function (r) {
        return (
          '<button class="danie rz"' +
          a('idz', 'przepis', r.n) +
          '>' +
          foto(r.n) +
          '<span class="t"><b>' +
          e(r.n) +
          '</b><span class="zl">' +
          znak(r.n) +
          '<small>' +
          r.czas +
          ' min' +
          (r.razy ? ', ' + kiedyOst(r) : '') +
          '</small></span></span><span class="licz" aria-label="Robione ' +
          lm(r.razy, 'raz', 'razy', 'razy') +
          '">' +
          r.razy +
          '×</span></button>'
        );
      })
      .join('') ||
      '<p class="sz" style="text-align:center;padding:30px 16px">Nic nie pasuje. Zdejmij filtr albo wyczyść szukanie.</p>') +
    nav('przepisy')
  );
};
E.przepis = function (t) {
  var r = przepis(D.st, t[1]);
  if (!r) return gora('Nie ma takiego przepisu', '', 'przepisy');
  var por = U.por || (r.przelicz ? D.st.ust.porcje : r.porcje),
    sk = por / r.porcje,
    dom = wolneDla(r.n);
  return (
    '<div class="hero">' +
    foto(r.n) +
    '<div class="gl"><button class="kolko" aria-label="Wróć"' +
    a('wroc', 'przepisy') +
    '>' +
    ik('lewo') +
    '</button><button class="kolko" aria-label="Popraw przepis"' +
    a('edytuj', r.n) +
    '>' +
    ik('olowek') +
    '</button></div></div><div class="nakladka"><h1 style="font-size:26px;line-height:1.15">' +
    e(r.n) +
    '</h1>' +
    '<div class="trzy"><span style="background:#cdeceb;color:#1a5f5f">Czas<b>' +
    r.czas +
    ' min</b></span><span style="background:#ffdccf;color:#a33e26">Robione<b>' +
    lm(r.razy, 'raz', 'razy', 'razy') +
    '</b></span><span style="background:#e6ddfa;color:#5b3fa3">Ostatnio<b>' +
    (r.razy && r.ostatnio ? kiedyOst(r) : 'brak') +
    '</b></span></div>' +
    (r.nasze ? '<section class="zolta"><h2>Po naszemu</h2><p>' + e(r.nasze) + '</p></section>' : '') +
    '<section class="karta"><div class="rz"><h2 style="flex:1">Składniki</h2><span class="krok" style="width:150px"><button aria-label="Mniej porcji"' +
    a('porcje', por, -1) +
    '>−</button><b>' +
    (r.przelicz ? lm(por, 'porcja', 'porcje', 'porcji') : lm(por, 'sztuka', 'sztuki', 'sztuk')) +
    '</b><button aria-label="Więcej porcji"' +
    a('porcje', por, 1) +
    '>+</button></span></div><div class="lista">' +
    (D.st.skladniki[r.n] || [])
      .map(function (s) {
        var il = s.il * sk,
          st = czyStarczy(produkt(dom, s.p), il, s.j),
          zam = st !== 't' && s.zam && czyStarczy(produkt(dom, s.zam), il, s.j) === 't',
          kon = (produkt(D.st, s.p) || {}).stan === 'Kończy się';
        if (zam) st = 't';
        else if (st === 't' && kon) st = 'k';
        return (
          '<div class="rz" style="min-height:46px"><i class="kr2" title="" style="background:' +
          { t: '#35a3a3', k: '#f0b429', n: '#e8785c', '?': '#d9c3b6' }[st] +
          '"></i><span class="t"><b style="font-weight:' +
          (s.kon ? 600 : 400) +
          '">' +
          e(s.p) +
          '</b>' +
          (!s.kon || s.zam
            ? '<small>' +
              [
                s.kon ? '' : 'opcjonalnie',
                zam ? 'macie zamiennik: ' + e(s.zam.toLowerCase()) : s.zam ? 'albo ' + e(s.zam.toLowerCase()) : ''
              ]
                .filter(Boolean)
                .join(', ') +
              '</small>'
            : '') +
          '</span><span class="il">' +
          e(zj(il, s.j)) +
          '</span></div>'
        );
      })
      .join('') +
    '</div><p class="pod" style="margin-top:8px">Zielone macie, żółte się kończy, czerwonego brakuje, szarego nie ma w spisie.</p></section>' +
    (r.opis
      ? '<section class="karta"><h2>Jak robimy</h2><p style="margin-top:6px;line-height:1.45">' + e(r.opis) + '</p></section>'
      : '') +
    (r.dziecko
      ? '<section class="karta" style="background:#e6ddfa"><h2 style="color:#5b3fa3">Dla dziecka</h2><p style="margin-top:4px">' +
        e(r.dziecko) +
        '</p></section>'
      : '') +
    (r.dni
      ? '<p class="sz">W lodówce wytrzyma ' + lm(r.dni, 'dzień', 'dni', 'dni') + '.</p>'
      : '<p class="sz">Nie wiadomo, ile wytrzyma w lodówce. <button class="lk"' + a('edytuj', r.n) + '>Uzupełnij</button></p>') +
    (r.zrodlo
      ? '<p class="sz">Źródło: ' +
        (/^https:\/\//.test(r.zrodlo)
          ? '<a target="_blank" rel="noopener noreferrer" href="' + e(r.zrodlo) + '">' + e(r.zrodlo.split('/')[2]) + '</a>'
          : e(r.zrodlo)) +
        '</p>'
      : '') +
    '</div><div class="stopka"><button class="g"' +
    a('paneldodaj', r.n) +
    '>Dodaj do planu</button></div>'
  );
};
E.inwentarz = function () {
  var P = D.st.produkty.filter(function (p) {
      return p.pilnuj;
    }),
    z = P.filter(function (p) {
      return p.stan !== '';
    }).length,
    bez = 0,
    dwa = 0;
  D.st.przepisy.forEach(function (r) {
    if (r.status === 'usunięty') return;
    var b = braki(wolneDla(r.n), r.n),
      x = b.brak + b.niewiem + konczySie(D.st, r.n);
    if (!x) bez++;
    else if (x <= 2) dwa++;
  });
  var pol = z < P.length * 0.6;
  return (
    gora('Inwentarz', stanSieci()) +
    '<section class="cieplo rz"><span class="t"><b style="font-size:20px;font-weight:700">' +
    (pol ? 'Spisane ' + z + ' z ' + P.length : lm(bez, 'danie', 'dania', 'dań') + ' bez zakupów') +
    '</b><span style="color:#6b5160;font-size:15px">' +
    (pol
      ? 'Przejdź po miejscach i zaznacz, co macie. Im pełniejszy spis, tym krótsza lista zakupów.'
      : 'Do kolejnych ' + dwa + ' brakuje najwyżej dwóch rzeczy.') +
    '</span></span><button class="g sr"' +
    (pol ? a('spis') : a('kroki', dzis())) +
    '>' +
    (pol ? 'Spisz' : 'Planuj') +
    '</button></section>' +
    doSpisania(D.st, dzis())
      .slice(0, 1)
      .map(function (z) {
        return (
          '<section class="zolta rz"><span class="t"><h2>Zakupy z ' +
          zakres(z.d, z.d) +
          '</h2><span style="font-size:14px">' +
          lm(z.poz.length, 'produkt', 'produkty', 'produktów') +
          ' z paragonu. Zaznaczcie, co jeszcze macie.</span></span><button class="g sr"' +
          a('panelparagon', z.d) +
          '>Spisz</button></section>'
        );
      })
      .join('') +
    '<div class="kafle">' +
    miejsca()
      .map(function (m, i) {
        var k = KOLM[i % KOLM.length],
          w = P.filter(function (p) {
            return p.miejsce === m;
          });
        return (
          '<button class="kafel" style="background:' +
          k[0] +
          '"' +
          a('idz', 'miejsce', m) +
          '><span><span class="ik" style="color:' +
          k[1] +
          '">' +
          ik(m, 23) +
          '</span>' +
          w.length +
          '</span><span>' +
          e(m) +
          '</span></button>'
        );
      })
      .join('') +
    '</div>' +
    '<p class="sz">Paragon z Lidla wrzuć na czat do Claude. Po odświeżeniu aplikacja zapyta tutaj, co z niego jeszcze macie.</p>' +
    nav('inwentarz')
  );
};
function miejsca() {
  var m = D.st.miejsca.slice();
  D.st.produkty.forEach(function (p) {
    if (p.miejsce && m.indexOf(p.miejsce) < 0) m.push(p.miejsce);
  });
  return m;
}
E.miejsce = function (t) {
  var m = t[1],
    w = D.st.produkty
      .filter(function (p) {
        return p.miejsce === m && (!U.spis || p.stan === '');
      })
      .sort(function (x, y) {
        return x.n.localeCompare(y.n, 'pl');
      });
  var got = [];
  if (m === 'Lodówka')
    Object.keys(D.st.plan)
      .sort()
      .forEach(function (k) {
        var x = D.st.plan[k];
        if (x.z && !x.ok && dzienZ(k) >= dzis() && D.st.plan[x.z] && D.st.plan[x.z].ok) got.push([x.p, k]);
      });
  return (
    gora(e(m), stanSieci(), 'inwentarz') +
    '<div class="chipy">' +
    miejsca()
      .map(function (x) {
        return '<button class="chip' + on(x === m) + '"' + a('miejsce', x) + '>' + e(x) + '</button>';
      })
      .join('') +
    '</div>' +
    '<div class="tabs"><button class="' +
    on(!U.spis) +
    '"' +
    a('spisany', '') +
    '>Wszystko</button><button class="' +
    on(U.spis) +
    '"' +
    a('spisany', '1') +
    '>Do spisania</button></div>' +
    (got.length && !U.spis
      ? '<section class="zolta"><h2>Gotowe porcje</h2>' +
        got
          .map(function (g) {
            return '<p style="margin-top:4px">' + e(g[0]) + ', na ' + NAD[dt(dzienZ(g[1]))] + '</p>';
          })
          .join('') +
        '</section>'
      : '') +
    (w.length
      ? '<section class="karta lista" style="padding:4px 12px 4px 16px">' +
        w
          .map(function (p) {
            return rzecz(p, true);
          })
          .join('') +
        '</section>'
      : '<p class="sz" style="text-align:center;padding:26px">' +
        (U.spis ? 'Tu wszystko spisane.' : 'Pusto. Dodaj pierwszą rzecz niżej.') +
        '</p>') +
    '<div class="dopisz"><form data-f="rzecz"><input id="nowe" class="pole" autocomplete="off" enterkeyhint="done" aria-label="Dodaj rzecz" placeholder="Dodaj rzecz" value="' +
    e(U.nowe) +
    '"><button class="g sr" style="min-height:50px">Dodaj</button></form></div>' +
    nav('inwentarz')
  );
};
E.po = function (t) {
  var k = t[1],
    w = D.st.plan[k];
  if (!w || !w.p) return gora('Tego posiłku już nie ma w planie', '', '');
  var r = przepis(D.st, w.p),
    d = dzienZ(k),
    m = posilekZ(k),
    por = porcjeZ(D.st, k),
    na = [1, 2, 3, 4, 5, 6].map(function (i) {
      return dzienPlus(d, i);
    }),
    byl = {};
  return (
    gora('Po posiłku', '', '') +
    '<section class="cieplo"><div class="rz">' +
    foto(w.p).replace('<img', '<img style="width:96px;height:96px;border-radius:22px;flex-shrink:0"') +
    '<span class="t"><small>' +
    MP[m][0] +
    ', ' +
    dz(d) +
    '</small><b style="font-size:18px">' +
    e(w.p) +
    '</b></span></div>' +
    (czyNowy(r)
      ? '<h2 style="font-size:18px;margin:14px 0 8px">Zostaje w Waszej bazie?</h2><button class="g"' +
        a('zostaje', w.p) +
        '>Tak, będziemy powtarzać</button><button class="g" style="background:#fff6f0;color:#a33e26;margin-top:8px"' +
        a('usun', w.p) +
        '>Nie, usuń przepis</button>'
      : '') +
    '</section>' +
    '<section class="zolta" style="padding:12px 10px"><h2 style="padding:0 6px 10px">Coś zostało? Zjemy to w:</h2>' +
    dniPasek(
      na,
      'reszta',
      por
        .filter(function (x) {
          return posilekZ(x) === m;
        })
        .map(dzienZ)
    ) +
    '</section>' +
    (r && nowySkrypt()
      ? '<section class="karta"><h2>Po naszemu</h2><p class="pod">Co zrobić inaczej następnym razem? Zobaczycie to przy przepisie.</p><textarea id="notatka" class="pole niska" aria-label="Po naszemu" placeholder="Np. mniej soli, dłużej w piekarniku">' +
        e(U.notatka === null ? r.nasze : U.notatka) +
        '</textarea></section>'
      : '') +
    '<section class="karta"><h2>Co się zmieniło w zapasach</h2><p class="pod">Sztuki odjęły się same. Popraw, jeśli coś się kończy.</p><div class="lista">' +
    skladnikiNa(D.st, w.p, 1)
      .filter(function (s) {
        if (byl[s.p]) return false;
        byl[s.p] = 1;
        return produkt(D.st, s.p);
      })
      .map(function (s) {
        return rzecz(produkt(D.st, s.p), true);
      })
      .join('') +
    '</div></section><div class="stopka"><button class="g"' +
    a('pogotowe', w.p) +
    '>Gotowe</button></div>'
  );
};
E.ustawienia = function () {
  var u = D.st.ust;
  function prz(akcja, v, nazwa, jest) {
    return (
      '<button class="rz" role="switch" aria-checked="' +
      jest +
      '"' +
      a(akcja, v) +
      '><span class="t">' +
      nazwa +
      '</span><span class="prz"></span></button>'
    );
  }
  return (
    gora('Ustawienia', stanSieci()) +
    '<section class="karta"><h2>Planowanie</h2><div class="lista"><label class="rz"><span class="t">Tydzień zaczyna się w</span><select id="start" class="pole" style="width:165px">' +
    [
      ['pt', 'piątek'],
      ['sob', 'sobotę'],
      ['pon', 'poniedziałek']
    ]
      .map(function (x) {
        return '<option value="' + x[0] + '"' + (u.start === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
      })
      .join('') +
    '</select></label><div class="rz"><span class="t">Porcji na posiłek</span>' +
    krokD('Porcje', u.porcje, 'ustporcje') +
    '</div></div></section>' +
    '<section class="karta"><h2>O które posiłki pytać</h2><div class="lista">' +
    POSILKI.map(function (m) {
      return prz('ustposilek', m, MP[m][0], (u.posilki || 'sok').indexOf(m) >= 0);
    }).join('') +
    '</div></section>' +
    '<section class="karta"><h2>Połączenie z arkuszem</h2><p style="margin:6px 0 12px">' +
    (siec === 'brak'
      ? 'Brak internetu. Wszystko zapisuje się w telefonie i dojdzie później.'
      : siec
        ? e(siec)
        : 'Działa. Ostatnia synchronizacja: ' +
          (D.kiedy ? new Date(D.kiedy).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }) : 'jeszcze nie było') +
          '.') +
    (D.ops.length ? ' Czeka na wysłanie: ' + D.ops.length + '.' : '') +
    '</p>' +
    (D.kiedy && !nowySkrypt()
      ? '<p class="uwaga">W arkuszu działa stara wersja skryptu, więc część funkcji czeka: cofanie, porcje dla gości, paragony i edycja przepisów. Wklej do arkusza nowy plik Kod.gs, uruchom Planer > 1. Przygotuj arkusz i we wdrożeniu wybierz „Nowa wersja”.</p>'
      : '') +
    '<div class="rz" style="flex-wrap:wrap"><button class="j" style="flex:1"' +
    a('synchro') +
    '>Synchronizuj</button><button class="j" style="flex:1 0 100%;order:1"' +
    a('panelnowykod') +
    '>Wklej nowy kod</button><button class="j" style="flex:1;color:#a33e26"' +
    a('panelrozlacz') +
    '>Rozłącz</button></div></section>' +
    nav('ustawienia')
  );
};
function start() {
  return (
    '<div style="text-align:center;padding:24px 8px 4px"><img src="ikona-192.png" alt="" style="width:92px;height:92px;border-radius:24px;margin:0 auto 18px"><h1 style="font-size:28px">Planer posiłków</h1><p class="sz" style="font-size:16px;margin-top:8px">Wklej kod połączenia. Znajdziesz go w arkuszu, w menu Planer, pozycja „Pokaż kod połączenia”.</p></div><form data-f="polacz" style="display:flex;flex-direction:column;gap:12px"><textarea id="kod" class="pole" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Kod połączenia" placeholder="PL1.…">' +
    e(U.kod) +
    '</textarea>' +
    (U.blad ? '<p style="color:#a33e26;font-weight:600">' + e(U.blad) + '</p>' : '') +
    '<button class="g"' +
    (U.laczy ? ' disabled' : '') +
    '>' +
    (U.laczy ? 'Łączę z arkuszem…' : 'Połącz') +
    '</button></form>' +
    (window.navigator.standalone === false
      ? '<section class="zolta"><h2>Najpierw dodaj ikonkę</h2><p style="margin-top:4px">W Safari wybierz Udostępnij, potem „Do ekranu początkowego”. Otwórz Planer z ikonki i dopiero tam wklej kod. Safari i ikonka mają osobną pamięć.</p></section>'
      : '')
  );
}
