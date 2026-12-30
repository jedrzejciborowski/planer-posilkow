'use strict';
// ---------- rysowanie ----------
// Po przerysowaniu fokus wraca na ten sam przycisk, a pola w panelu zachowują wpisany tekst
function znakPola(f) {
  if (!f || f === document.body) return '';
  if (f.id) return '#' + CSS.escape(f.id);
  if (!f.dataset || !f.dataset.a) return '';
  return ['a', 'v', 'w']
    .map(function (x) {
      return f.dataset[x] === undefined ? '' : '[data-' + x + '="' + CSS.escape(f.dataset[x]) + '"]';
    })
    .join('');
}
var przedPanelem = '',
  ktoryPanel = '';
// Ekran rysuje się od nowa także po synchronizacji, więc ruch dostaje tylko to, co naprawdę się zmieniło
var ostatniDzien = '';
function odhaczone(ap) {
  var w = {};
  ap.querySelectorAll('.poz[data-a="mam"]').forEach(function (x) {
    w[x.dataset.v] = x.classList.contains('on');
  });
  return w;
}
function ozyw(ap, pn, byly, nowyPanel) {
  ap.querySelectorAll('.poz.on[data-a="mam"]').forEach(function (x) {
    if (byly[x.dataset.v] === false) x.classList.add('swiezo');
  });
  if (nowyPanel) pn.firstElementChild.classList.add('wjazd');
  var t = D.st ? trasa() : ['-'],
    d = t[0] === '' || t[0] === 'dzien' ? (/^\d{4}/.test(t[1] || '') ? t[1] : dzis()) : '';
  ap.classList.remove('w-przod', 'w-tyl');
  if (d && ostatniDzien && d !== ostatniDzien) ap.classList.add(d > ostatniDzien ? 'w-przod' : 'w-tyl');
  ostatniDzien = d;
}
function rysuj() {
  var ap = document.getElementById('app'),
    pn = document.getElementById('panel'),
    f = document.activeElement,
    pole = znakPola(f),
    s = null,
    pola = {},
    byly = odhaczone(ap);
  podreczne = {};
  try {
    s = [f.selectionStart, f.selectionEnd];
  } catch (x) {}
  var ch = ap.querySelector('.chipy'),
    cx = ch ? ch.scrollLeft : 0,
    sp = pn.querySelector('.pan'),
    sy = sp ? sp.scrollTop : 0,
    nowy = U.panel ? U.panel.n : '';
  if (nowy && nowy === ktoryPanel)
    pn.querySelectorAll('input[id],select[id],textarea[id]').forEach(function (x) {
      pola[x.id] = x.value;
    });
  if (!D.st) {
    ap.innerHTML = start();
    pn.innerHTML = '';
    nowy = '';
  } else {
    var t = trasa();
    ap.innerHTML = (E[t[0]] || E[''])(t);
    pn.innerHTML = U.panel
      ? '<div class="tlo"' +
        a('zamknij') +
        '><section class="pan" role="dialog" aria-modal="true" tabindex="-1" data-a="nic">' +
        P[U.panel.n](U.panel.v) +
        '</section></div>'
      : '';
  }
  ozyw(ap, pn, byly, nowy && !ktoryPanel);
  Object.keys(pola).forEach(function (x) {
    var w = document.getElementById(x);
    if (w) w.value = pola[x];
  });
  document.body.style.overflow = nowy ? 'hidden' : '';
  ap.inert = !!nowy;
  ch = ap.querySelector('.chipy');
  if (ch) {
    ch.scrollLeft = cx;
    var o = ch.querySelector('.on');
    if (o && (o.offsetLeft < cx || o.offsetLeft + o.offsetWidth > cx + ch.clientWidth)) ch.scrollLeft = o.offsetLeft - 16;
  }
  sp = pn.querySelector('.pan');
  if (sp) sp.scrollTop = sy;
  if (nowy && !ktoryPanel) przedPanelem = pole;
  var cel = null;
  if (nowy !== ktoryPanel) cel = nowy ? sp : przedPanelem && document.querySelector(przedPanelem);
  else if (pole) cel = (nowy ? pn : document).querySelector(pole);
  ktoryPanel = nowy;
  if (cel && cel !== document.activeElement) {
    cel.focus({ preventScroll: true });
    if (cel.id && s && s[0] !== null && s[0] !== undefined)
      try {
        cel.setSelectionRange(s[0], s[1]);
      } catch (x) {}
  }
}
document.addEventListener('keydown', function (ev) {
  if (ev.key === 'Escape' && U.panel) A.zamknij();
});
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-a]');
  if (!b || b.disabled) return;
  var n = b.dataset.a;
  if (n === 'nic') return;
  if (A[n]) A[n](b.dataset.v, b.dataset.w);
});
document.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var f = F[ev.target.dataset.f];
  if (f) f();
});
document.addEventListener('input', function (ev) {
  var i = ev.target.id;
  if (i === 'nowe') {
    U.nowe = ev.target.value;
    if (trasa()[0] === 'zakupy') rysuj();
  } else if (i === 'szuk') {
    U.szuk = ev.target.value;
    rysuj();
  } else if (i === 'kod') U.kod = ev.target.value;
  else if (i === 'notatka') U.notatka = ev.target.value;
  else if (ev.target.dataset.pole) wpisz(ev.target);
});
document.addEventListener('change', function (ev) {
  var i = ev.target.id;
  if (i === 'sort') {
    U.sort = ev.target.value;
    rysuj();
  } else if (i === 'start') rob({ t: 'ust', k: 'start', v: ev.target.value });
});
document.addEventListener(
  'error',
  function (ev) {
    var i = ev.target;
    if (i.tagName === 'IMG' && !/talerz/.test(i.src)) i.src = 'foto/talerz.jpg';
  },
  true
);
document.addEventListener('visibilitychange', function () {
  if (!document.hidden && D.st) {
    rysuj();
    synchro();
  }
});
window.addEventListener('online', function () {
  if (D.st) synchro();
});
setInterval(function () {
  if (!document.hidden && D.st) synchro();
}, 60000);
if ('serviceWorker' in navigator) {
  var pierwszy = !navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register('sw.js')
    .then(function (rej) {
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) rej.update().catch(function () {});
      });
    })
    .catch(function () {});
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!pierwszy) dymek('Jest nowa wersja aplikacji.', { napis: 'Odśwież', akcja: 'odswiez' });
    pierwszy = false;
  });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
rysuj();
if (D.st) synchro();
