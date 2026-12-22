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
