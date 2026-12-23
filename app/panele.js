'use strict';
// ---------- panele ----------
var P = {
  filtry: function () {
    function gr(k, t, l) {
      return (
        '<div><h3 class="sz" style="margin-bottom:8px">' +
        t +
        '</h3><div class="chipy zaw">' +
        l
          .map(function (x) {
            return (
              '<button class="chip' +
              on(U.fil[k].indexOf(x) >= 0) +
              '" aria-pressed="' +
              (U.fil[k].indexOf(x) >= 0) +
              '"' +
              a('filtr', k, x) +
              '>' +
              e(duza(x)) +
              '</button>'
            );
          })
          .join('') +
        '</div></div>'
      );
    }
    function war(k) {
      var w = {};
      D.st.przepisy.forEach(function (r) {
        if (r[k] && r.status !== 'usunięty') w[r[k]] = 1;
      });
      return Object.keys(w).sort(function (x, y) {
        return x.localeCompare(y, 'pl');
      });
    }
    return (
      '<div class="rz"><h2 style="flex:1">Filtry</h2><button class="lk cz"' +
      a('czyscfiltry') +
      '>Wyczyść</button></div>' +
      gr('szybko', 'Szybki wybór', ['Do 30 minut', 'Macie wszystko']) +
      gr('rodzaj', 'Rodzaj dania', war('rodzaj')) +
      gr('glowny', 'Główny składnik', war('glowny')) +
      '<button class="g"' +
      a('zamknij') +
      '>Pokaż przepisy</button>'
    );
  },
  dodaj: function (v) {
    var r = przepis(D.st, v.n),
      d = v.d || dzis(),
      dni = [];
    for (var i = 0; i < 7; i++) dni.push(dzienPlus(dzis(), i));
    var pasuje = posilki().filter(function (m) {
      return r.m.indexOf(m) >= 0;
    });
    return (
      '<h2>' +
      e(v.n) +
      '</h2>' +
      (v.por ? '<p class="sz">' + lm(v.por, 'porcja', 'porcje', 'porcji') + ' na ten posiłek.</p>' : '') +
      dniPasek(dni, 'dodajdzien', d, true) +
      (pasuje.length
        ? '<div class="trzy">' +
          pasuje
            .map(function (m) {
              var w = D.st.plan[klucz(d, m)];
              return (
                '<div><button class="g" style="padding:0 8px"' +
                a('dodajposilek', m) +
                '>' +
                MP[m][0] +
                '</button>' +
                (w && w.p ? '<small class="pod zajete">teraz: ' + e(w.p) + '</small>' : '') +
                '</div>'
              );
            })
            .join('') +
          '</div>'
        : '<p>Tego posiłku nie planujecie. Włącz go w Ustawieniach.</p>') +
      '<button class="lk"' +
      a('zamknij') +
      '>Anuluj</button>'
    );
  },
  zamien: function (v) {
    return (
      '<h2>Zamienić danie?</h2><p>' +
      duza(dz(v.d)) +
      ', ' +
      MP[v.m][0].toLowerCase() +
      ': jest już ' +
      e(v.jest) +
      '.</p><button class="g"' +
      a('zamien') +
      '>Zamień na: ' +
      e(v.n) +
      '</button><button class="lk"' +
      a('paneldodaj', v.n) +
      '>Wybierz inny dzień</button>'
    );
  },
  powtorz: function (v) {
    var ops = powtorz(D.st, dzienPlus(v.d, -7), v.d, dzis()),
      ile = ops.filter(function (o) {
        return !U.kopia[o.k];
      }).length;
    return (
      '<h2>Powtórz poprzedni tydzień</h2><p class="sz">Odznacz, czego nie chcecie. Zaplanowane już posiłki zostają bez zmian.</p><div class="lista">' +
      ops
        .map(function (o) {
          var jest = !U.kopia[o.k],
            d = dzienZ(o.k);
          return (
            '<button class="poz rz' +
            on(jest) +
            ' wybor" aria-pressed="' +
            jest +
            '"' +
            a('kopiaprzelacz', o.k) +
            '><span class="kw">' +
            (jest ? ik('ptak', 18) : '') +
            '</span><span class="t"><b>' +
            e(o.p) +
            '</b><small>' +
            [d]
              .concat(o.na)
              .map(function (x) {
                return KR[dt(x)] + ' ' + +x.slice(8);
              })
              .join(', ') +
            ', ' +
            MP[posilekZ(o.k)][0].toLowerCase() +
            '</small></span></button>'
          );
        })
        .join('') +
      '</div><button class="g"' +
      (ile ? '' : ' disabled') +
      a('powtorz') +
      '>Zaplanuj ' +
      lm(ile, 'danie', 'dania', 'dań') +
      '</button><button class="lk"' +
      a('zamknij') +
      '>Anuluj</button>'
    );
  },
  paragon: function (v) {
    var z = paragonZ(v.d);
    if (!z) return '<h2>Ten paragon jest już spisany</h2><button class="g"' + a('zamknij') + '>Dobrze</button>';
    return (
      '<h2>Zakupy z ' +
      zakres(z.d, z.d) +
      '</h2><p class="sz">Ile macie teraz? Małym drukiem jest to, co było na paragonie.</p><div class="lista">' +
      z.poz
        .map(function (x) {
          var p = produkt(D.st, x.p),
            s = stanZParagonu(x);
          return (
            '<div class="rz"><span class="t"><b>' +
            e(x.p) +
            '</b><small>kupione: ' +
            li(x.il) +
            ' ' +
            e(p.j) +
            '</small></span>' +
            (typeof s === 'number'
              ? krokD(x.p, li(s) + ' ' + e(p.j), 'parile')
              : '<button class="stan st-' +
                { Jest: 'j', 'Kończy się': 'k', 'Nie ma': 'n' }[s] +
                '"' +
                a('parstan', x.p) +
                '>' +
                e(s) +
                '</button>') +
            '</div>'
          );
        })
        .join('') +
      '</div><button class="g"' +
      a('paragonok') +
      '>Zapisz w inwentarzu</button><button class="lk"' +
      a('paragonpomin') +
      '>Pomiń ten paragon</button>'
    );
  },
  nowykod: function () {
    return (
      '<h2>Wklej nowy kod</h2><p class="sz">Znajdziesz go w arkuszu, w menu Planer. Niewysłane zmiany zostają w telefonie i dojdą po połączeniu.</p><form data-f="nowykod" style="display:flex;flex-direction:column;gap:12px"><textarea id="nowykod" class="pole" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Kod połączenia" placeholder="PL1.…"></textarea><button class="g"' +
      (U.laczy ? ' disabled' : '') +
      '>' +
      (U.laczy ? 'Łączę z arkuszem…' : 'Połącz') +
      '</button></form><button class="lk"' +
      a('zamknij') +
      '>Anuluj</button>'
    );
  },
  koniec: function () {
    var L = lista(D.st, dzis()).poz.filter(function (x) {
      return x.ok;
    });
    return (
      '<h2>Dodaj do inwentarza</h2><p class="sz">Popraw liczby, jeśli kupiliście więcej albo mniej.</p><div class="lista">' +
      L.map(function (x) {
        var n = doDodania(D.st, x),
          v = U.ile[x.p] === undefined ? n : U.ile[x.p],
          pr = produkt(D.st, x.p);
        return (
          '<div class="rz"><span class="t"><b>' +
          e(x.p) +
          '</b><small>' +
          e(pr ? pr.miejsce : '') +
          '</small></span>' +
          (n === null
            ? '<span class="zn m" style="align-self:center;padding:8px 14px">Jest</span>'
            : krokD(x.p, li(v) + ' ' + e(pr.j), 'ilekup')) +
          '</div>'
        );
      }).join('') +
      '</div><button class="g"' +
      a('koniecok') +
      '>Dodaj ' +
      lm(L.length, 'produkt', 'produkty', 'produktów') +
      '</button><button class="lk"' +
      a('zamknij') +
      '>Jeszcze kupujemy</button>'
    );
  },
  zapas: function (v) {
    var p = produkt(D.st, v.n);
    return (
      '<h2>' +
      e(v.n) +
      '</h2><div class="rz"><span class="t">Na zapas</span>' +
      krokD(v.n, li(D.st.zapas[v.n] || 0) + ' ' + e(p ? p.j : ''), 'ilezapas') +
      '</div><button class="g"' +
      a('zamknij') +
      '>Gotowe</button><button class="lk cz"' +
      a('usunzapas', v.n) +
      '>Usuń zapas z listy</button>'
    );
  },
  produkt: function (v) {
    function opc(id, l, w) {
      return (
        '<select class="pole" id="' +
        id +
        '">' +
        l
          .map(function (x) {
            return '<option' + (x === w ? ' selected' : '') + '>' + e(x) + '</option>';
          })
          .join('') +
        '</select>'
      );
    }
    return (
      '<h2>Nowy produkt</h2><form data-f="produkt" style="display:flex;flex-direction:column;gap:12px"><label>Nazwa<input class="pole" id="p-n" value="' +
      e(duza(v.n)) +
      '"></label><label>Dział w sklepie' +
      opc('p-d', D.st.dzialy, 'Inne') +
      '</label><label>Miejsce w domu' +
      opc('p-m', miejsca(), v.m || 'Szafka cargo') +
      '</label><label>Jak liczymy' +
      opc('p-l', ['Jest / Kończy się / Nie ma', 'Na sztuki', 'Na opakowania'], '') +
      '</label><button class="g">Dodaj</button></form><button class="lk"' +
      a('zamknij') +
      '>Anuluj</button>'
    );
  },
  rozlacz: function () {
    return (
      '<h2>Rozłączyć ten telefon?</h2><p>' +
      (D.ops.length ? 'Zmiany, które nie doszły jeszcze do arkusza (' + D.ops.length + '), przepadną. ' : '') +
      'Dane w arkuszu zostają. Żeby wrócić, trzeba będzie wkleić kod połączenia.</p><button class="g" style="background:#a33e26"' +
      a('rozlacz') +
      '>Rozłącz</button><button class="lk"' +
      a('zamknij') +
      '>Zostaw</button>'
    );
  }
};
function paragonZ(d) {
  return doSpisania(D.st, dzis()).filter(function (z) {
    return z.d === d;
  })[0];
}
// Zanim ktoś poprawi: znana liczba sztuk z inwentarza, a gdy jej nie ma, ilość z paragonu
function stanZParagonu(x) {
  var p = produkt(D.st, x.p);
  if (U.par[x.p] !== undefined) return U.par[x.p];
  if (typeof p.stan === 'number') return p.stan;
  return p.licz === 'sztuki' ? x.il : 'Jest';
}
function panel(n, v) {
  U.panel = { n: n, v: v || {} };
  rysuj();
}
