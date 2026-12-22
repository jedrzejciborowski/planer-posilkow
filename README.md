# Planer posiłków

Domowa aplikacja na telefon: plan tygodnia, lista zakupów, przepisy i inwentarz. Dane są w prywatnym Arkuszu Google, w tym repozytorium jest tylko kod.

- `skrypt/Kod.gs` – łącznik wklejany do arkusza (Rozszerzenia > Apps Script). Powstaje z `skrypt/arkusz.gs` i `logika.js` poleceniem `sh zbuduj.sh`.
- `testy/` – `node testy/logika.test.js kopia-bazy.json`. Kopii bazy ani kodu połączenia nie wgrywamy do repozytorium.
- Krój pisma Figtree: licencja OFL, `figtree-LICENCJA.txt`.
