# Milo Games

Eine öffentliche Spiele-Website mit GitHub Pages. Die Startseite liegt in `index.html`, ihre Spielvorschauen in `assets/` und die unveränderten Einzelspiele im Ordner `games/`.

## Spiele hinzufügen

1. Lege die HTML-Datei des Spiels in `games/` ab.
2. Ergänze in `index.html` eine weitere Kachel und verlinke sie auf `./games/dein-spiel.html`.
3. Passe die Anzahl neben „Alle Spiele“ an.

Die Spiele können lokal eingebundene Bilder, Stylesheets oder Skripte verwenden, sofern deren Pfade und Ordnerstruktur mit hochgeladen werden.

## GitHub Pages

Pages wird aus dem `main`-Branch und dem Repository-Stammverzeichnis (`/`) veröffentlicht. Die Website ist unter [laskpqow.github.io/milo-games](https://laskpqow.github.io/milo-games/) erreichbar, sobald GitHub Pages die erste Veröffentlichung abgeschlossen hat.

## Datenbankmigrationen

SQL-Dateien unter `supabase/migrations/` werden nicht automatisch ausgeführt. Führe sie im Supabase SQL Editor des Projekts aus, bevor die jeweilige Funktion verwendet wird.
