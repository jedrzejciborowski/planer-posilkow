'use strict';
// ---------- dodawanie i poprawianie przepisu ----------
var JEDNOSTKI = ['g', 'ml', 'szt.', 'op.', 'łyżka', 'łyżeczka', 'szklanka', 'szczypta', 'ząbek', 'kromka'];
function doEdycji(n) {
  var r = n ? przepis(D.st, n) : null;
  if (n && !r) return null;
  return {
    n: n || '',
    nowy: !n,
    r: r
      ? {
          m: r.m,
          rodzaj: r.rodzaj,
          glowny: r.glowny,
          czas: r.czas,
          porcje: r.porcje,
          opis: r.opis,
          dziecko: r.dziecko,
          nasze: r.nasze,
          dni: r.dni || '',
          przelicz: r.przelicz
        }
      : {
          m: '',
          rodzaj: '',
          glowny: '',
          czas: 30,
          porcje: D.st.ust.porcje,
          opis: '',
          dziecko: '',
          nasze: '',
          dni: '',
          przelicz: true
        },
    sk: r ? kopia(D.st.skladniki[n] || []) : [pustySkladnik()]
  };
}
function pustySkladnik() {
  return { p: '', il: '', j: 'g', kon: true, zam: '' };
}
function wpisz(el) {
  var c = el.dataset.pole.split('.');
  if (!U.ed) return;
  if (c[0] === 'n') U.ed.n = el.value;
  else if (c[0] === 'sk') U.ed.sk[+c[1]][c[2]] = el.value;
  else U.ed.r[c[1]] = el.value;
}
function naLiczbe(x) {
  var n = parseFloat(String(x).replace(',', '.'));
  return n > 0 ? n : 0;
}
E.edycja = function (t) {
  if (!U.ed) U.ed = doEdycji(t[1]);
  var x = U.ed;
  if (!x) return gora('Nie ma takiego przepisu', '', 'przepisy');
  function wartosci(pole) {
    var w = {};
    D.st.przepisy.forEach(function (r) {
      if (r[pole]) w[r[pole]] = 1;
    });
    return Object.keys(w).sort();
  }
  function spis(id, l) {
    return '<datalist id="' + id + '">' + l.map((y) => '<option value="' + e(y) + '">').join('') + '</datalist>';
  }
  function pole(nazwa, klucz, w, dodatki) {
    var id = 'e-' + klucz.replace(/\./g, '-');
    return `<label>${nazwa}<input id="${id}" class="pole" data-pole="${klucz}" value="${e(w)}" ${dodatki || ''}></label>`;
  }
  function tekst(nazwa, klucz, w) {
    return `<label>${nazwa}<textarea id="e-${klucz.replace('.', '-')}" class="pole niska" data-pole="${klucz}">${e(w)}</textarea></label>`;
  }
  var jedn = JEDNOSTKI.slice();
  Object.keys(D.st.skladniki).forEach(function (n) {
    D.st.skladniki[n].forEach(function (s) {
      if (s.j && jedn.indexOf(s.j) < 0) jedn.push(s.j);
    });
  });
  var skladniki = x.sk
    .map(function (s, i) {
      return `<div class="sklad">
        <input id="e-sk-${i}-p" class="pole" list="e-produkty" autocomplete="off" aria-label="Składnik ${i + 1}" placeholder="Składnik" data-pole="sk.${i}.p" value="${e(s.p)}">
        <button type="button" class="kosz" aria-label="Usuń składnik ${i + 1}"${a('usunskladnik', i)}>${ik('x', 18)}</button>
        <div class="wiersz">
          <input id="e-sk-${i}-il" class="pole" inputmode="decimal" aria-label="Ilość" placeholder="Ile" data-pole="sk.${i}.il" value="${e(String(s.il).replace('.', ','))}">
          <select id="e-sk-${i}-j" class="pole" aria-label="Jednostka" data-pole="sk.${i}.j">${jedn.map((j) => `<option${j === s.j ? ' selected' : ''}>${e(j)}</option>`).join('')}</select>
          <button type="button" class="chip${on(s.kon)}" aria-pressed="${s.kon}"${a('konieczny', i)}>Konieczny</button>
        </div>
      </div>`;
    })
    .join('');
  return (
    gora(x.nowy ? 'Nowy przepis' : e(x.n), '', x.nowy ? 'przepisy' : 'przepis/' + encodeURIComponent(x.n)) +
    `<form data-f="przepis" class="ed" style="display:flex;flex-direction:column;gap:14px">
      <section class="karta" style="display:grid;gap:12px">
        ${x.nowy ? pole('Nazwa', 'n', x.n, 'autocomplete="off"') : ''}
        <div class="pod2">Na jaki posiłek<div class="chipy zaw">${POSILKI.map((m) => `<button type="button" class="chip${on(x.r.m.indexOf(m) >= 0)}" aria-pressed="${x.r.m.indexOf(m) >= 0}"${a('edposilek', m)}>${MP[m][0]}</button>`).join('')}</div></div>
        <div class="dwa">${pole('Czas w minutach', 'r.czas', x.r.czas, 'inputmode="numeric"')}${pole('Porcji w przepisie', 'r.porcje', x.r.porcje, 'inputmode="numeric"')}</div>
        <div class="dwa">${pole('Rodzaj', 'r.rodzaj', x.r.rodzaj, 'list="e-rodzaje"')}${pole('Główny składnik', 'r.glowny', x.r.glowny, 'list="e-glowne"')}</div>
        ${pole('Ile dni wytrzyma w lodówce', 'r.dni', x.r.dni, 'inputmode="numeric" placeholder="Puste, gdy nie wiadomo"')}
        <button type="button" class="rz" role="switch" aria-checked="${x.r.przelicz !== false}"${a('edprzelicz')}><span class="t">Przeliczaj na liczbę osób</span><span class="prz"></span></button>
      </section>
      <section class="karta"><h2>Składniki</h2>${skladniki}<button type="button" class="j" style="width:100%"${a('dodajskladnik')}>+ Dodaj składnik</button></section>
      <section class="karta" style="display:grid;gap:12px">${tekst('Jak robimy', 'r.opis', x.r.opis)}${tekst('Dla dziecka', 'r.dziecko', x.r.dziecko)}${tekst('Po naszemu', 'r.nasze', x.r.nasze)}</section>
      <div class="stopka"><button class="g">Zapisz przepis</button></div>
    </form>` +
    spis(
      'e-produkty',
      D.st.produkty.map((p) => p.n)
    ) +
    spis('e-rodzaje', wartosci('rodzaj')) +
    spis('e-glowne', wartosci('glowny'))
  );
};
Object.assign(A, {
  nowyprzepis: function () {
    otworzEdycje();
  },
  edytuj: function (v) {
    otworzEdycje(v);
  },
  edposilek: function (m) {
    U.ed.r.m = POSILKI.filter((y) => U.ed.r.m.indexOf(y) >= 0 !== (y === m)).join('');
    rysuj();
  },
  edprzelicz: function () {
    U.ed.r.przelicz = U.ed.r.przelicz === false;
    rysuj();
  },
  konieczny: function (i) {
    U.ed.sk[i].kon = !U.ed.sk[i].kon;
    rysuj();
  },
  dodajskladnik: function () {
    U.ed.sk.push(pustySkladnik());
    rysuj();
    document.getElementById('e-sk-' + (U.ed.sk.length - 1) + '-p').focus();
  },
  usunskladnik: function (i) {
    U.ed.sk.splice(+i, 1);
    rysuj();
  }
});
function otworzEdycje(n) {
  if (!nowySkrypt()) dymek('To zadziała po wgraniu nowego skryptu do arkusza. Szczegóły w Ustawieniach.');
  else if (n) idz('edycja', n);
  else idz('edycja');
}
F.przepis = function () {
  var x = U.ed,
    n = x.n.trim(),
    sk = x.sk.filter((s) => s.p.trim());
  if (!n) return dymek('Wpisz nazwę przepisu.');
  if (x.nowy && D.st.przepisy.some((r) => r.status !== 'usunięty' && maly(r.n) === maly(n)))
    return dymek('Taki przepis już jest.');
  if (!x.r.m) return dymek('Zaznacz, na jaki to posiłek.');
  if (!naLiczbe(x.r.porcje)) return dymek('Wpisz, na ile porcji jest przepis.');
  if (!sk.length) return dymek('Dodaj przynajmniej jeden składnik.');
  for (var i = 0; i < sk.length; i++) {
    var p = D.st.produkty.filter((y) => maly(y.n) === maly(sk[i].p.trim()))[0];
    if (!p) {
      panel('produkt', { n: sk[i].p.trim(), edycja: x.sk.indexOf(sk[i]) });
      return dymek('Tego składnika nie ma w bazie. Dodaj go, a potem zapisz przepis.');
    }
    if (!naLiczbe(sk[i].il)) return dymek('Wpisz ilość: ' + p.n + '.');
    sk[i].p = p.n;
  }
  var ok = rob({
    t: 'zapiszprzepis',
    n: n,
    nowy: x.nowy,
    r: Object.assign({}, x.r, {
      rodzaj: x.r.rodzaj.trim(),
      glowny: x.r.glowny.trim(),
      opis: x.r.opis.trim(),
      dziecko: x.r.dziecko.trim(),
      nasze: x.r.nasze.trim(),
      czas: Math.round(naLiczbe(x.r.czas)),
      porcje: naLiczbe(x.r.porcje),
      dni: Math.round(naLiczbe(x.r.dni))
    }),
    sk: sk.map((s) => ({ p: s.p, il: naLiczbe(s.il), j: s.j, kon: s.kon, zam: s.zam || '' }))
  });
  if (!ok) return;
  dymek('Przepis zapisany.');
  wroc('przepis/' + encodeURIComponent(n));
};
