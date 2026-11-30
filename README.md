# Dirk und die Pumpen

Ein kleines Browserspiel zum Ruhestand von Dirk: zehn Kläranlagen, zehn Mini-Spiele.

- Spielen: einfach `index.html` öffnen (oder die GitHub-Pages-Seite).
- Quelltext liegt in `src/`, `python3 build.py` baut daraus `index.html`.
- Globale Bestenliste: Supabase-Projekt anlegen, `supabase-highscores.sql` im SQL-Editor ausführen und in `src/90_core.js` bei `const SUPA` die Project URL und den Publishable key eintragen (ist bereits eingetragen).
