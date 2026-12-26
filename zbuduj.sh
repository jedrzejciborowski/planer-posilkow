#!/bin/sh
# Uruchom po każdej zmianie w kodzie: sh zbuduj.sh
set -e
cd "$(dirname "$0")"
# 1. Skrypt do arkusza: łącznik + wspólna logika
{ cat skrypt/arkusz.gs; echo; echo "// ===== wspólna logika, ta sama co w telefonie ====="; cat logika.js; } > skrypt/Kod.gs
# 2. Numer wersji plików aplikacji. Po nim telefon poznaje, że ma pobrać nową wersję.
W=$(cat index.html styl.css logika.js app/*.js manifest.webmanifest | sha256sum | cut -c1-10)
sed "s/^const PAMIEC = .*/const PAMIEC = 'planer-$W';/" sw.js > sw.tmp && mv sw.tmp sw.js
