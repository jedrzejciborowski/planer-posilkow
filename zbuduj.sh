#!/bin/sh
# Skleja skrypt do arkusza: łącznik + wspólna logika
{ cat skrypt/arkusz.gs; echo; echo "// ===== wspólna logika, ta sama co w telefonie ====="; cat logika.js; } > skrypt/Kod.gs
