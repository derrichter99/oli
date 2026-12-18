# Olis App

Web-App für die Schwangerschaft: Lebensmittel-Check („Kann ich das essen?“), Termine und Untersuchungen, wöchentliche Gewichtskurve, Ultraschall- und Bauchfotos im Vergleich sowie ein Mahlzeiten-Tagebuch mit Nährstoffbedarf und Wochenvorschlägen.

- Läuft ohne Server direkt über GitHub Pages und lässt sich auf dem Handy installieren („Zum Startbildschirm hinzufügen“).
- Alle Daten und Fotos bleiben im Browser auf dem Gerät (IndexedDB). Unter „Profil & Daten“ gibt es eine Sicherung zum Herunterladen.
- Lebensmittel-Ampel: Flyer „Gesunde Ernährung in der Schwangerschaft“ (rund-ums-baby.de), ergänzt durch gesund.bund.de. Nährstoffbedarf: DGE-Referenzwerte für Schwangere.

Die App gibt Orientierung und ersetzt keine ärztliche Beratung.

## Lokal starten

```
python3 -m http.server 8000
```
Dann http://localhost:8000 öffnen.

## Lebensmittel ergänzen

Neue Einträge kommen in `js/foods.js`. Nach Änderungen in `sw.js` die `VERSION` erhöhen, damit installierte Apps das Update laden.
