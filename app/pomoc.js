'use strict';
// Nazwy, ikony i drobne funkcje tekstowe
var MP = { s: ['Śniadanie', 'śniadanie'], o: ['Obiad', 'obiad'], k: ['Kolacja', 'kolację'] };
var KR = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
var PEL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
var ZD = ['z niedzieli', 'z poniedziałku', 'z wtorku', 'ze środy', 'z czwartku', 'z piątku', 'z soboty'];
var NAD = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
var MIES = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia'
];
var KOLD = ['#35a3a3', '#d99a2b', '#e8785c', '#d9708f', '#4f97d6', '#b39c8c', '#28598a', '#8f74d6'];
var KOLM = [
  ['#cdeceb', '#1a5f5f'],
  ['#d8e9f8', '#28598a'],
  ['#ffecc2', '#7c4a05'],
  ['#ffdccf', '#a33e26'],
  ['#eee2d8', '#6b4f3f'],
  ['#e6ddfa', '#5b3fa3'],
  ['#fbd9e3', '#94365a'],
  ['#d9ecd6', '#35633a']
];
var IK = {
  kosz: '<path d="M4 10h16l-1.6 9H5.6zM8 10l3-6M16 10l-3-6M9.5 13v3M14.5 13v3"/>',
  kal: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7"/>',
  ksi: '<path d="M5 4h13v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11M9 8h5"/>',
  dom: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
  ust: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  olowek: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM14 6.5l3.5 3.5"/>',
  lewo: '<path d="M14.5 6l-6 6 6 6"/>',
  prawo: '<path d="M9.5 6l6 6-6 6"/>',
  ptak: '<path d="M4.5 12.8l4.8 4.8L19.5 7.2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  Lodówka: '<path d="M6 3h12v18H6zM6 10h12M9 6v1.5M9 13v3"/>',
  Zamrażalnik: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
  'Szafka cargo': '<path d="M7 3h10v18H7zM7 9h10M7 15h10"/>',
  'Szafka nad blatem': '<path d="M3 5h18v12H3zM12 5v12M9.5 10v2M14.5 10v2"/>',
  Blat: '<path d="M3 10h18M5 10v10M19 10v10M9 10V5h6v5"/>',
  Łazienka: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0"/>',
  'Szafa gospodarcza': '<path d="M5 3h14v18H5zM12 3v18M9.5 11v2M14.5 11v2"/>',
  Lekarstwa: '<path d="M4 7h16v13H4zM9 7V4h6v3M12 10.5v6M9 13.5h6"/>'
};
function ik(n, s) {
  return (
    '<svg width="' +
    (s || 22) +
    '" height="' +
    (s || 22) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (IK[n] || IK['Szafka cargo']) +
    '</svg>'
  );
}
function e(x) {
  return String(x === null || x === undefined ? '' : x).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function a(akcja, v, w) {
  return (
    ' data-a="' +
    akcja +
    '"' +
    (v !== undefined ? ' data-v="' + e(v) + '"' : '') +
    (w !== undefined ? ' data-w="' + e(w) + '"' : '')
  );
}
function on(x) {
  return x ? ' on' : '';
}
function maly(t) {
  return t
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
function foto(n) {
  return (
    '<img alt="" loading="lazy" src="foto/' +
    maly(n)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '.jpg">'
  );
}
function lm(n, jeden, kilka, wiele) {
  var d = n % 10,
    s = n % 100;
  return n + ' ' + (n === 1 ? jeden : d >= 2 && d <= 4 && (s < 12 || s > 14) ? kilka : wiele);
}
var ODM = {
  kromka: ['kromki', 'kromek'],
  łyżka: ['łyżki', 'łyżek'],
  łyżeczka: ['łyżeczki', 'łyżeczek'],
  ząbek: ['ząbki', 'ząbków', 'ząbka'],
  szczypta: ['szczypty', 'szczypt'],
  garść: ['garście', 'garści', 'garści'],
  plaster: ['plastry', 'plastrów', 'plastra'],
  gałązka: ['gałązki', 'gałązek'],
  szklanka: ['szklanki', 'szklanek'],
  pęczek: ['pęczki', 'pęczków', 'pęczka'],
  łodyga: ['łodygi', 'łodyg'],
  główka: ['główki', 'główek']
};
function zj(v, j) {
  var o = ODM[j],
    r = kuchennie(v, j);
  if (!o || r === 1) return li(r) + ' ' + j;
  if (r % 1) return li(r) + ' ' + (o[2] || o[0]);
  return lm(r, j, o[0], o[1]);
}
// Zaokrąglenie do tego, co da się odmierzyć: 533,33 g to 530 g, a 5,33 jajka to 5,5
function kuchennie(v, j) {
  if (j === 'g' || j === 'ml')
    return v >= 100 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v / 5) * 5 : Math.round(v * 10) / 10;
  return v >= 1 ? Math.round(v * 2) / 2 : Math.max(0.25, Math.round(v * 4) / 4);
}
function li(x) {
  return String(Math.round(x * 100) / 100).replace('.', ',');
}
