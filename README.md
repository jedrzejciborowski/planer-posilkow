# Planer posiłków

Domowa aplikacja na telefon: plan tygodnia, lista zakupów, przepisy i inwentarz. Dane są w prywatnym Arkuszu Google, w tym repozytorium jest tylko kod.

## Pierwsze uruchomienie

1. W arkuszu otwórz Rozszerzenia > Apps Script, wklej całą zawartość `skrypt/Kod.gs` i zapisz.
2. Odśwież arkusz i wybierz Planer > 1. Przygotuj arkusz. Google poprosi o zgodę.
3. W Apps Script wybierz Wdróż > Nowe wdrożenie > Aplikacja internetowa. Wykonuj jako: Ja. Dostęp: Każdy. Skopiuj adres kończący się na `/exec`.
4. W arkuszu wybierz Planer > 2. Pokaż kod połączenia i wklej adres.
5. Na telefonie dodaj aplikację do ekranu początkowego, otwórz ją z ikonki i wklej kod. Kod traktuj jak hasło.

## Aktualizacja skryptu w arkuszu

Potrzebna, gdy zmieni się `skrypt/Kod.gs`. Aplikacja sama powie o tym w Ustawieniach.

1. Podmień całą treść w Apps Script na nowy `skrypt/Kod.gs` i zapisz.
2. W arkuszu wybierz Planer > 1. Przygotuj arkusz. Dopisze brakujące kolumny i zakładki, danych nie rusza.
3. Wdróż > Zarządzaj wdrożeniami > ołówek > Wersja: Nowa wersja > Wdróż. Nie twórz nowego wdrożenia, bo zmieni się adres.

## Zakładki arkusza

- **Produkty, Przepisy, Składniki, Listy**: baza. W Składnikach kolumny F i G liczy jedna formuła z wiersza 2, nie wpisuj tam nic ręcznie.
- **Paragony**: zakupy. Aplikacja pyta w Inwentarzu, co z nich jeszcze macie.
- **Przeliczniki**: ile kromek ma chleb, ile ząbków główka czosnku. Wartości startowe są szacunkowe, popraw je pod siebie. Gdy przelicznika brak, lista pokazuje jedną sztukę.
- **Plan, Lista, Ustawienia**: prowadzi je aplikacja.

## Kod

- `logika.js`: wspólna logika telefonu i arkusza, bez dotykania ekranu.
- `app/`: ekrany, panele, akcje, synchronizacja, edycja przepisów.
- `skrypt/arkusz.gs`: odczyt i zapis arkusza. `skrypt/Kod.gs` powstaje automatycznie, nie edytuj go.
- `sw.js`: działanie bez zasięgu.

Po każdej zmianie uruchom `sh zbuduj.sh`. Bez tego telefony nie pobiorą nowej wersji.

## Testy

- `node testy/logika.test.js` i `node testy/poprawki.test.js`: logika i skrypt na zmyślonej bazie `testy/baza.js`.
- `node testy/logika.test.js kopia-bazy.json`: to samo na kopii prawdziwej bazy. Kopii bazy ani kodu połączenia nie wgrywamy do repozytorium.
- `node testy/ekrany.test.js`: klikanie w przeglądarce, wymaga Playwrighta.
- `node testy/serwer.js`: aplikacja do ręcznych prób na `http://localhost:8123`. W konsoli ustaw `PLANER_TEST = 1`, kod połączenia jest pod `/kod`.

Krój pisma Figtree: licencja OFL, `figtree-LICENCJA.txt`.
