// Wspólna logika planera. Ten sam plik działa w telefonie i w skrypcie arkusza.
var POSILKI = ['s', 'o', 'k'];
var SPIZARNIA = ['Sypkie', 'Oleje i przyprawy'];

function kopia(x) {
  return JSON.parse(JSON.stringify(x));
}
function zaokr(x) {
  return Math.round(x * 1000) / 1000;
}
function dzienPlus(d, n) {
  var p = d.split('-'),
    t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return t.toISOString().slice(0, 10);
}
function roznicaDni(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
}
function klucz(d, m) {
  return d + '|' + m;
}
function dzienZ(k) {
  return k.split('|')[0];
}
function posilekZ(k) {
  return k.split('|')[1];
}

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
  var a = baza(1, pr.j),
    b = baza(il, j);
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
function skala(st, r, n) {
  return r && r.przelicz !== false && r.porcje > 0 ? (n || st.ust.porcje) / r.porcje : 1;
}
// Składniki dania po przeliczeniu porcji. n to porcje ustawione dla tego jednego posiłku.
// Gdy brakuje głównego, a jest zamiennik, bierzemy zamiennik.
function skladnikiNa(st, nazwa, razy, n) {
  var r = przepis(st, nazwa),
    sk = skala(st, r, n) * (razy || 1);
  return (st.skladniki[nazwa] || []).map(function (s) {
    var il = zaokr(s.il * sk),
      p = s.p,
      stan = czyStarczy(produkt(st, p), il, s.j),
      za = '';
    if (stan !== 't' && s.zam) {
      var z = czyStarczy(produkt(st, s.zam), il, s.j);
      if (z === 't') {
        za = p;
        p = s.zam;
        stan = 't';
      }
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
// Ile koniecznych składników jest na wykończeniu
function konczySie(st, nazwa) {
  return skladnikiNa(st, nazwa, 1).filter(function (s) {
    var pr = produkt(st, s.p);
    return s.kon && pr && pr.stan === 'Kończy się';
  }).length;
}
// Klucze posiłków, które jedzą z tego gotowania. Zjedzona porcja poprzedniego dania się nie liczy.
function porcjeZ(st, k) {
  var g = st.plan[k];
  return Object.keys(st.plan).filter(function (x) {
    return st.plan[x].z === k && (!g || !g.p || g.p === st.plan[x].p);
  });
}

// Gotowania, które są jeszcze przed Wami. Posiłków wyłączonych w Ustawieniach nie liczymy.
function doUgotowania(st, dzis) {
  return Object.keys(st.plan)
    .sort()
    .filter(function (k) {
      var w = st.plan[k];
      return dzienZ(k) >= dzis && !w.ok && w.p && !w.z && przepis(st, w.p) && (st.ust.posilki || 'sok').indexOf(posilekZ(k)) >= 0;
    });
}
// Stan domu po odjęciu tego, co zajęły zaplanowane dania. Pomija posiłek bezK i danie bezN.
function poPlanie(st, dzis, bezK, bezN) {
  var idzie = {};
  doUgotowania(st, dzis).forEach(function (k) {
    var w = st.plan[k];
    if (k === bezK || w.p === bezN) return;
    skladnikiNa(st, w.p, 1 + porcjeZ(st, k).length, w.n).forEach(function (s) {
      var pr = produkt(st, s.p);
      if (!s.kon || !pr || typeof pr.stan !== 'number') return;
      idzie[s.p] = (idzie[s.p] || 0) + (wDomowej(s.il, s.j, pr) || 0);
    });
  });
  return Object.assign({}, st, {
    produkty: st.produkty.map(function (p) {
      if (!idzie[p.n]) return p;
      var zost = zaokr(p.stan - idzie[p.n]);
      return Object.assign({}, p, { stan: zost > 0.02 ? zost : 0 });
    })
  });
}

function lista(st, dzis) {
  var potrzeba = {},
    dla = {},
    dni = [];
  doUgotowania(st, dzis).forEach(function (k) {
    var w = st.plan[k],
      porcje = porcjeZ(st, k),
      razy = 1 + porcje.length;
    dni.push(dzienZ(k));
    porcje.forEach(function (x) {
      dni.push(dzienZ(x));
    });
    skladnikiNa(st, w.p, razy, w.n).forEach(function (s) {
      if (!s.kon) return;
      var pr = produkt(st, s.p),
        wd = pr && pr.op ? wDomowej(s.il, s.j, pr) : null;
      var b = wd === null ? baza(s.il, s.j) : baza(wd, pr.j);
      potrzeba[s.p] = potrzeba[s.p] || {};
      potrzeba[s.p][b[1]] = (potrzeba[s.p][b[1]] || 0) + b[0];
      dla[s.p] = dla[s.p] || [];
      var op = w.p + (razy > 1 ? ' na ' + razy + ' dni' : '');
      if (dla[s.p].indexOf(op) < 0) dla[s.p].push(op);
    });
  });
  var kup = {},
    sprawdz = [];
  Object.keys(potrzeba).forEach(function (n) {
    var pr = produkt(st, n),
      stan = pr ? pr.stan : '',
      il = potrzeba[n];
    if (stan === 'Jest') return;
    if ((stan === '' || stan === null) && pr && SPIZARNIA.indexOf(pr.dzial) >= 0 && !st.zapas[n]) {
      sprawdz.push({ p: n, dla: dla[n] });
      return;
    }
    if (typeof stan === 'number' && stan > 0) {
      var ma = baza(stan, pr.j),
        reszta = {},
        inne = true;
      Object.keys(il).forEach(function (j) {
        if (j === ma[1]) {
          inne = false;
          if (il[j] - ma[0] > 0.03) reszta[j] = il[j] - ma[0];
        }
      });
      if (inne || !Object.keys(reszta).length) return;
      il = reszta;
    }
    kup[n] = { p: n, il: il, dla: dla[n].slice() };
  });
  Object.keys(st.zapas).forEach(function (n) {
    var pr = produkt(st, n),
      b = baza(st.zapas[n], pr ? pr.j : 'szt.');
    if (!kup[n]) kup[n] = { p: n, il: {}, dla: [] };
    // Przy „Jest / Nie ma” wystarczy ilość z przepisów, sztuk na zapas nie doliczamy
    if (!Object.keys(kup[n].il).length || (pr && pr.licz === 'sztuki') || kup[n].il[b[1]])
      kup[n].il[b[1]] = (kup[n].il[b[1]] || 0) + b[0];
    kup[n].zapas = st.zapas[n];
    kup[n].dla.push('na zapas');
  });
  var poz = Object.keys(kup).map(function (n) {
    var pr = produkt(st, n);
    kup[n].dzial = pr ? pr.dzial : 'Inne';
    kup[n].ok = !!st.mam[n];
    return kup[n];
  });
  var konczy = st.produkty
    .filter(function (p) {
      return p.pilnuj && !kup[p.n] && (p.stan === 'Kończy się' || p.stan === 'Nie ma' || p.stan === 0);
    })
    .map(function (p) {
      return p.n;
    });
  dni.sort();
  return { poz: poz, sprawdz: sprawdz, konczy: konczy, od: dni[0] || '', do: dni[dni.length - 1] || '' };
}
// Ile dopisać do zapasów po zakupie jednej pozycji z listy
function doDodania(st, x) {
  var pr = produkt(st, x.p);
  if (!pr || pr.licz !== 'sztuki') return null;
  var b = baza(1, pr.j)[1],
    il = x.il[b];
  if (!il) return Math.max(1, x.zapas || 1);
  // Kilogramy i litry co 0,1, gramy i mililitry co 10, reszta w całych sztukach
  var krok = { kg: 0.1, l: 0.1, g: 10, ml: 10 }[pr.j] || 1;
  return zaokr(Math.max(krok, Math.ceil(zBazy(il, pr.j) / krok - 0.02) * krok));
}
// Ile jednostek kuchennych mieści jedna sztuka ze sklepu. Wartości szacunkowe, do poprawienia w zakładce Przeliczniki.
var PRZELICZNIKI = [
  ['Chleb', 'kromka', 16],
  ['Chleb tostowy', 'kromka', 20],
  ['Czosnek', 'ząbek', 10]
];
// Pozycja z listy tak, jak się ją kupuje: ilość do koszyka i drobnym drukiem to, czego potrzeba w kuchni
function naPolke(st, x) {
  var pr = produkt(st, x.p),
    dom = pr ? baza(1, pr.j)[1] : '',
    il = {},
    drobne = {};
  Object.keys(x.il).forEach(function (j) {
    (j === 'g' || j === 'ml' || j === dom || /^(szt|op)/.test(j) ? il : drobne)[j] = x.il[j];
  });
  if (!Object.keys(il).length && Object.keys(drobne).length) {
    var sztuk = 0;
    Object.keys(drobne).forEach(function (j) {
      var wsp = ((st.przel || {})[x.p] || {})[j];
      if (!wsp)
        PRZELICZNIKI.forEach(function (w) {
          if (w[0] === x.p && w[1] === j) wsp = w[2];
        });
      if (wsp) sztuk += drobne[j] / wsp;
    });
    il[/^(szt|op)/.test(dom) ? dom : 'szt.'] = Math.max(1, Math.ceil(sztuk - 0.02));
  }
  return { il: il, drobne: drobne };
}
// Ptaszek dotyczy bieżących zakupów. Gdy produkt schodzi z listy, ptaszek znika razem z nim.
function sprzatnijPtaszki(st, dzis) {
  var naLiscie = {};
  if (!Object.keys(st.mam).length) return;
  lista(st, dzis).poz.forEach(function (x) {
    naLiscie[x.p] = true;
  });
  Object.keys(st.mam).forEach(function (n) {
    if (!naLiscie[n]) delete st.mam[n];
  });
}

// Zakupy z paragonów, o które warto zapytać: z 3 tygodni, każdy produkt tylko przy ostatnim zakupie
function doSpisania(st, dzis) {
  var byl = {},
    gotowe = (st.ust.paragony || '').split(',');
  return (st.paragony || [])
    .slice()
    .sort(function (x, y) {
      return x.d < y.d ? 1 : -1;
    })
    .map(function (z) {
      return {
        d: z.d,
        poz: z.poz
          .filter(function (x) {
            if (byl[x.p] || !produkt(st, x.p)) return false;
            return (byl[x.p] = true);
          })
          .sort(function (x, y) {
            return x.p.localeCompare(y.p, 'pl');
          })
      };
    })
    .filter(function (z) {
      return z.poz.length && gotowe.indexOf(z.d) < 0 && roznicaDni(z.d, dzis) <= 21;
    });
}
// Zmiany, które przenoszą plan z tygodnia od dnia „z” na tydzień od dnia „na”. Zajętych miejsc nie ruszają.
function powtorz(st, z, na, dzis) {
  var ile = roznicaDni(z, na),
    zajete = {},
    ops = [];
  function przesun(k) {
    return klucz(dzienPlus(dzienZ(k), ile), posilekZ(k));
  }
  function wolne(k) {
    return dzienZ(k) >= dzis && !st.plan[k] && !zajete[k];
  }
  Object.keys(st.plan)
    .sort()
    .forEach(function (k) {
      var w = st.plan[k],
        r = przepis(st, w.p),
        cel = przesun(k);
      if (dzienZ(k) < z || roznicaDni(z, dzienZ(k)) > 6 || !w.p || w.z || !r || r.status === 'usunięty') return;
      if ((st.ust.posilki || 'sok').indexOf(posilekZ(k)) < 0 || !wolne(cel)) return;
      zajete[cel] = true;
      var dni = porcjeZ(st, k)
        .map(przesun)
        .filter(function (x) {
          if (!wolne(x)) return false;
          return (zajete[x] = true);
        });
      var op = { t: 'plan', k: cel, p: w.p, na: dni.map(dzienZ).sort() };
      if (w.n) op.n = w.n;
      ops.push(op);
    });
  return ops;
}

// ---------- cofanie ----------
var POLA_COFANE = ['status', 'razy', 'ostatnio', 'nasze'];
function takiSam(x, y) {
  function f(w) {
    return w ? JSON.stringify([w.p, w.z || '', !!w.ok, w.n || 0]) : '';
  }
  return f(x) === f(y);
}
// Co się zmieniło między stanami a i b: pary [było, jest]
function roznica(a, b) {
  var zm = { plan: {}, stan: {}, mam: {}, zapas: {}, przepisy: {}, ust: {} };
  function pary(x, y, cel) {
    Object.keys(Object.assign({}, x, y)).forEach(function (k) {
      if (JSON.stringify(x[k]) !== JSON.stringify(y[k]))
        cel[k] = [x[k] === undefined ? null : x[k], y[k] === undefined ? null : y[k]];
    });
  }
  pary(a.plan, b.plan, zm.plan);
  pary(a.mam, b.mam, zm.mam);
  pary(a.zapas, b.zapas, zm.zapas);
  pary(a.ust, b.ust, zm.ust);
  b.produkty.forEach(function (p) {
    var o = produkt(a, p.n);
    if (o && o.stan !== p.stan) zm.stan[p.n] = [o.stan, p.stan];
  });
  b.przepisy.forEach(function (r) {
    var o = przepis(a, r.n),
      w = {};
    if (!o) return;
    POLA_COFANE.forEach(function (f) {
      if (o[f] !== r[f]) w[f] = [o[f], r[f]];
    });
    if (Object.keys(w).length) zm.przepisy[r.n] = w;
  });
  return kopia(zm);
}
// Odwraca zmianę. Tego, co ktoś zdążył zmienić później, nie rusza.
function cofnij(st, zm) {
  Object.keys(zm.plan).forEach(function (k) {
    var x = zm.plan[k];
    if (!takiSam(st.plan[k], x[1])) return;
    if (x[0]) st.plan[k] = kopia(x[0]);
    else delete st.plan[k];
  });
  ['mam', 'zapas', 'ust'].forEach(function (c) {
    Object.keys(zm[c]).forEach(function (k) {
      var x = zm[c][k],
        jest = st[c][k] === undefined ? null : st[c][k];
      if (jest !== x[1]) return;
      if (x[0] === null) delete st[c][k];
      else st[c][k] = x[0];
    });
  });
  Object.keys(zm.stan).forEach(function (n) {
    var pr = produkt(st, n),
      x = zm.stan[n];
    if (!pr) return;
    if (pr.stan === x[1]) pr.stan = x[0];
    else if (typeof pr.stan === 'number' && typeof x[1] === 'number') zmienStan(st, n, (x[0] || 0) - x[1]);
  });
  Object.keys(zm.przepisy).forEach(function (n) {
    var r = przepis(st, n),
      w = zm.przepisy[n];
    if (!r) return;
    Object.keys(w).forEach(function (f) {
      if (f === 'razy') r.razy = Math.max(0, r.razy + w.razy[0] - w.razy[1]);
      else if (r[f] === w[f][1]) r[f] = w[f][0];
    });
  });
}

// Cofnięte gotowanie oddaje datę „Ostatnio” poprzedniemu, niezależnie od kolejności odhaczania
function cofnijOstatnio(st, r, k) {
  var d = dzienZ(k),
    poprz = st.plan[k].o || '',
    daty = [poprz === d ? '' : poprz];
  Object.keys(st.plan).forEach(function (x) {
    var w = st.plan[x];
    if (x === k || w.p !== r.n || !w.ok || w.z) return;
    if (w.o === d) w.o = poprz;
    daty.push(dzienZ(x));
    if (w.o) daty.push(w.o);
  });
  if (r.ostatnio === d) r.ostatnio = daty.sort().pop();
}
function zmienStan(st, n, ile) {
  var pr = produkt(st, n);
  if (pr && typeof pr.stan === 'number') pr.stan = Math.max(0, zaokr(pr.stan + ile));
}

// Jedna zmiana. Zwraca ten sam obiekt stanu, już zmieniony. op.dz to data w telefonie, który ją zrobił.
function zastosuj(st, op) {
  if (op.dz) sprzatnijPtaszki(st, op.dz);
  zmien(st, op);
  if (op.dz) sprzatnijPtaszki(st, op.dz);
  return st;
}
function zmien(st, op) {
  var w, r, pr;
  if (op.t === 'plan') {
    porcjeZ(st, op.k).forEach(function (x) {
      if (!st.plan[x].ok) delete st.plan[x];
    });
    if (op.p === null) {
      delete st.plan[op.k];
      return st;
    }
    st.plan[op.k] = { p: op.p, z: '', ok: false, u: {} };
    if (op.p && op.n > 0) st.plan[op.k].n = op.n;
    (op.p ? op.na || [] : []).forEach(function (d) {
      var x = klucz(d, posilekZ(op.k));
      if (x === op.k || (st.plan[x] && st.plan[x].ok)) return;
      porcjeZ(st, x).forEach(function (y) {
        if (!st.plan[y].ok) delete st.plan[y];
      });
      st.plan[x] = { p: op.p, z: op.k, ok: false, u: {} };
    });
  } else if (op.t === 'reszta') {
    w = st.plan[op.k];
    if (!w || !w.p) return st;
    var x = klucz(op.d, op.m || posilekZ(op.k));
    if (op.ok) {
      if (x !== op.k && !(st.plan[x] && st.plan[x].ok)) st.plan[x] = { p: w.p, z: op.k, ok: false, u: {} };
    } else if (st.plan[x] && st.plan[x].z === op.k) delete st.plan[x];
  } else if (op.t === 'zrob') {
    w = st.plan[op.k];
    if (!w || !w.p || !!w.ok === !!op.ok) return st;
    r = przepis(st, w.p);
    if (op.ok) {
      w.ok = true;
      w.u = {};
      if (!w.z) {
        if (r) {
          w.o = r.ostatnio || '';
          r.razy = (r.razy || 0) + 1;
          if (dzienZ(op.k) > (r.ostatnio || '')) r.ostatnio = dzienZ(op.k);
        }
        skladnikiNa(st, w.p, 1 + porcjeZ(st, op.k).length, w.n).forEach(function (s) {
          pr = produkt(st, s.p);
          if (!s.kon || !pr || typeof pr.stan !== 'number') return;
          var tyle = wDomowej(s.il, s.j, pr);
          if (tyle === null) return;
          var ile = Math.min(pr.stan, zaokr(tyle));
          if (pr.stan - ile <= 0.02) ile = pr.stan;
          if (ile > 0) {
            pr.stan = zaokr(pr.stan - ile);
            w.u[s.p] = zaokr((w.u[s.p] || 0) + ile);
          }
        });
      }
    } else {
      w.ok = false;
      if (!w.z) {
        if (r) {
          r.razy = Math.max(0, (r.razy || 0) - 1);
          if (w.o !== undefined) cofnijOstatnio(st, r, op.k);
        }
        Object.keys(w.u || {}).forEach(function (n) {
          zmienStan(st, n, w.u[n]);
        });
      }
      w.u = {};
      delete w.o;
    }
  } else if (op.t === 'stan') {
    pr = produkt(st, op.p);
    if (pr) pr.stan = op.v;
  } else if (op.t === 'produkt') {
    if (!produkt(st, op.n))
      st.produkty.push({
        n: op.n,
        dzial: op.dzial,
        miejsce: op.miejsce,
        licz: op.licz,
        j: op.j,
        pilnuj: true,
        stan: op.stan === undefined ? '' : op.stan
      });
  } else if (op.t === 'miejsce') {
    pr = produkt(st, op.p);
    if (pr) pr.miejsce = op.v;
  } else if (op.t === 'zapas') {
    if (op.n > 0) st.zapas[op.p] = op.n;
    else {
      delete st.zapas[op.p];
    }
  } else if (op.t === 'mam') {
    if (op.ok) st.mam[op.p] = true;
    else delete st.mam[op.p];
  } else if (op.t === 'koniec') {
    op.rzeczy.forEach(function (x) {
      // Bez ptaszka ta rzecz została już dopisana, np. z drugiego telefonu
      if (!st.mam[x.p]) return;
      pr = produkt(st, x.p);
      if (pr) pr.stan = x.n === null ? 'Jest' : zaokr((typeof pr.stan === 'number' ? pr.stan : 0) + x.n);
      delete st.mam[x.p];
      delete st.zapas[x.p];
    });
  } else if (op.t === 'przepis') {
    r = przepis(st, op.n);
    if (r) {
      r.status = op.zostaje ? 'potwierdzony' : 'usunięty';
      if (!op.zostaje)
        Object.keys(st.plan).forEach(function (k) {
          if (st.plan[k].p === op.n && !st.plan[k].ok) delete st.plan[k];
        });
    }
  } else if (op.t === 'zapiszprzepis') {
    r = przepis(st, op.n);
    if (op.nowy && r && r.status !== 'usunięty') return st;
    if (!r) {
      if (!op.nowy) return st;
      r = { n: op.n, zrodlo: 'Dodany w aplikacji', razy: 0, ostatnio: '', ratuje: '' };
      st.przepisy.push(r);
    }
    if (op.nowy) r.status = 'nowy';
    ['m', 'rodzaj', 'glowny', 'czas', 'porcje', 'opis', 'dziecko', 'nasze', 'dni', 'przelicz'].forEach(function (f) {
      r[f] = op.r[f];
    });
    st.skladniki[op.n] = kopia(op.sk);
  } else if (op.t === 'notatka') {
    r = przepis(st, op.n);
    if (r) r.nasze = op.v;
  } else if (op.t === 'porcje') {
    w = st.plan[op.k];
    if (!w || !w.p || w.z || w.ok) return st;
    if (op.n > 0) w.n = op.n;
    else delete w.n;
  } else if (op.t === 'paragon') {
    op.rzeczy.forEach(function (x) {
      pr = produkt(st, x.p);
      if (pr) pr.stan = x.v;
    });
    st.ust.paragony = (st.ust.paragony ? st.ust.paragony.split(',') : []).concat(op.d).slice(-30).join(',');
  } else if (op.t === 'cofnij') {
    cofnij(st, op.zm);
  } else if (op.t === 'ust') {
    st.ust[op.k] = op.v;
  }
  return st;
}
function czyNowy(r) {
  return !!r && r.status.indexOf('potwierdzony') < 0 && r.status !== 'usunięty';
}
