// Zmyślona baza do testów. Układ zakładek taki jak w prawdziwym arkuszu, treść przykładowa.
const N = (n) => Array(n).fill('nagłówek');
const P = (n, dzial, miejsce, licz, j, stan = '', op = '', kup = '') => [n, dzial, miejsce, licz, j, 'tak', stan, '', '', kup, '', op];
const R = (n, posilek, rodzaj, glowny, czas, status, w = {}) => [
  n, posilek, rodzaj, glowny, czas, w.porcje || 3, status, 'Przykład', 'Przygotuj i podaj.', '', w.nasze || '', w.razy || 0, w.ostatnio || '', w.przelicz || 'tak', w.dni || '', w.ratuje || ''
];
const S = (r, ...l) => l.map(([p, il, j, kon = 'tak', zam = '']) => [r, p, il, j, kon, '', '', zam]);
const D = (d) => ({ $d: d });
const Z = (d, p, il) => [D(d), p.toUpperCase(), p, il, 1, 0, il, 1, il, 1];
module.exports = {
  Produkty: [
    N(12),
    P('Chleb', 'Pieczywo', 'Blat', 'stan', 'szt.', '', '', D('2026-12-21')),
    P('Ciasto na pizzę', 'Nabiał i jajka', 'Lodówka', 'sztuki', 'op.'),
    P('Czosnek', 'Warzywa i owoce', 'Blat', 'stan', 'szt.'),
    P('Filet z kurczaka', 'Mięso i ryby', 'Lodówka', 'stan', 'kg'),
    P('Jajka', 'Nabiał i jajka', 'Lodówka', 'sztuki', 'szt.', '', '', D('2026-12-21')),
    P('Makaron', 'Sypkie', 'Szafka cargo', 'sztuki', 'op.', '', '500 g'),
    P('Masło', 'Nabiał i jajka', 'Lodówka', 'stan', 'op.', '', '200 g'),
    P('Masło orzechowe', 'Puszki i słoiki', 'Szafka cargo', 'stan', 'szt.'),
    P('Mleko', 'Nabiał i jajka', 'Lodówka', 'stan', 'szt.', 'Nie ma'),
    P('Mozzarella', 'Nabiał i jajka', 'Lodówka', 'sztuki', 'szt.', '', '125 g'),
    P('Oliwa', 'Oleje i przyprawy', 'Szafka cargo', 'stan', 'szt.'),
    P('Passata', 'Puszki i słoiki', 'Szafka cargo', 'sztuki', 'szt.', '', '690 ml'),
    P('Pesto', 'Puszki i słoiki', 'Szafka cargo', 'sztuki', 'szt.'),
    P('Pomidory', 'Warzywa i owoce', 'Blat', 'stan', 'kg'),
    P('Ryż', 'Sypkie', 'Szafka cargo', 'stan', 'op.'),
    P('Bataty', 'Warzywa i owoce', 'Blat', 'stan', 'kg')
  ],
  Przepisy: [
    N(16),
    R('Butter chicken', 'obiad', 'z ryżem', 'kurczak', 30, 'z przepisu', { porcje: 2, dni: 3 }),
    R('Pizza domowa', 'obiad', 'z pieca', 'ciasto', 100, 'potwierdzony', { razy: 2, ostatnio: D('2026-12-10') }),
    R('Schabowe z kurczaka z batatami', 'obiad', 'klasyka', 'kurczak', 45, 'potwierdzony, ilości do sprawdzenia'),
    R('Makaron z pesto', 'obiad, kolacja', 'makaron', 'makaron', 15, 'propozycja, do poprawy'),
    R('Makaron z chorizo', 'obiad', 'makaron', 'makaron', 25, 'propozycja, do poprawy'),
    R('Jajecznica', 'śniadanie, kolacja', 'jajka', 'jajka', 10, 'potwierdzony', { razy: 9, ostatnio: D('2026-12-20') }),
    R('Szakszuka', 'śniadanie, kolacja', 'jajka', 'jajka', 25, 'potwierdzony', { dni: 1 }),
    R('Owsianka', 'śniadanie', 'na słodko', 'płatki', 10, 'potwierdzony'),
    R('Kanapki', 'śniadanie, kolacja', 'na zimno', 'pieczywo', 10, 'potwierdzony', { nasze: 'Najczęściej robione.', ratuje: 'Chleb' }),
    R('Muffinki', 'śniadanie', 'na słodko', 'jajka', 40, 'z przepisu', { porcje: 8, przelicz: 'nie', dni: 3 })
  ],
  Składniki: [
    N(8),
    ...S('Butter chicken', ['Filet z kurczaka', 300, 'g'], ['Masło orzechowe', 1, 'łyżka'], ['Ryż', 70, 'g'], ['Czosnek', 1, 'ząbek'], ['Oliwa', 0.5, 'łyżka']),
    ...S('Pizza domowa', ['Ciasto na pizzę', 1, 'op.'], ['Mozzarella', 150, 'g'], ['Passata', 150, 'ml']),
    ...S('Schabowe z kurczaka z batatami', ['Filet z kurczaka', 400, 'g'], ['Bataty', 600, 'g'], ['Jajka', 1, 'szt.']),
    ...S('Makaron z pesto', ['Makaron', 250, 'g'], ['Pesto', 1, 'szt.']),
    ...S('Makaron z chorizo', ['Makaron', 250, 'g'], ['Passata', 200, 'ml'], ['Czosnek', 2, 'ząbek']),
    ...S('Jajecznica', ['Jajka', 6, 'szt.'], ['Masło', 10, 'g'], ['Chleb', 3, 'kromka', 'nie']),
    ...S('Szakszuka', ['Jajka', 6, 'szt.'], ['Pomidory', 400, 'g', 'tak', 'Passata']),
    ...S('Owsianka', ['Mleko', 500, 'ml']),
    ...S('Kanapki', ['Chleb', 6, 'kromka'], ['Masło', 30, 'g']),
    ...S('Muffinki', ['Jajka', 2, 'szt.'], ['Masło', 50, 'g'])
  ],
  Paragony: [N(10), Z('2026-12-18', 'Jajka', 10), Z('2026-12-18', 'Pesto', 1), Z('2026-12-21', 'Jajka', 20), Z('2026-12-21', 'Chleb', 1), [D('2026-12-21'), 'COŚ', 'DOPISZ DO NAZW', 1, 1, 0, 1, 1, 1, 1], ['', '', '', '', '', '', '', '', '', '']],
  Listy: [
    N(4),
    ...['Warzywa i owoce', 'Pieczywo', 'Mięso i ryby', 'Nabiał i jajka', 'Puszki i słoiki', 'Sypkie', 'Oleje i przyprawy', 'Inne'].map((d, i) => [
      d, ['Lodówka', 'Szafka cargo', 'Blat', 'Zamrażalnik'][i] || '', '', i ? '' : 3
    ])
  ]
};
