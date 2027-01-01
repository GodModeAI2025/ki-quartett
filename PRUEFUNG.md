# Prüfung vom 1. Januar 2027

`index.html` hat 2.401.918 Byte. SHA-256 `87a91bcc9f2bec24f97002a6bc162efdad64238145cbb04171ba0d66d6fdf263`.

- `npm test` prüft den Build, das Deck, verdeckte Hände, ungültige Eingaben, die Rangfolge, Stechen und Kartenbestand in 150 simulierten Partien.
- `npm run qa` öffnete die HTML-Datei und die lokale Webseite in Chromium 161, Firefox 162 und WebKit 27.2. Start, Kartenansicht, Regeln, ungültiger Beitritt, Tisch mit zwei Plätzen, Kurzspiel mit vier Plätzen, Vergleich und Weiterklicken liefen durch. Die Website nutzte einen simulierten Touchscreen mit 375 × 812 Pixeln. In Chromium meldete axe bei den getesteten Ansichten keine Verstöße in den geprüften WCAG-A- und AA-Regeln. Das ist keine vollständige Prüfung der Barrierefreiheit.
- `npm run online` spielte eine Partie in vier separaten Chromium-Profilen mit lokal nachgebildeter Vermittlung und echten Datenkanälen. Gleicher aktiver Platz, verdeckte Karten, alle Stiche und Endstand wurden abgeglichen. Die Revanche, der Ersatz eines Gastes durch eine KI und der Ausstieg des Gastgebers funktionierten. Für einen gezielten Durchlauf über die öffentliche Vermittlung gibt es die Umgebungsvariable `LIVE=1`. Über `URL_GAME` lässt sich die Spielseite vorgeben.
- `node tests/preview.js` erzeugt zwölf Bilder eines reproduzierbaren Kurzspiels mit 1280 × 800 Pixeln in Chromium. Die gezeigten Eingaben beginnen mit dem Tisch und der Wahl des Kurzspiels. Im ersten Stich wird Intelligenz gewählt. Das Spiel lief in beiden Fassungen bis zum Sieg von Nova mit 18 Karten. Danach startete die Revanche.
- [Vorher](bilder/start-before.webp) und [nachher](bilder/start-after.webp) zeigen den Einstieg aus demselben Test. Der Kartenfächer zeigt jetzt zwei der jüngsten Modelle. [Die Spielvorschau](bilder/partie.gif) zeigt die Auswahl und Auflösung der ersten fünf Kartenvergleiche.

## Verbindungsaufbau

Beim Test der ersten Fassung schloss die öffentliche Vermittlung den Kanal nach der Antwort des Gastgebers mit Code 1008. Die Antwort enthielt zusätzlich die Kanaloptionen des Angebots. Die korrigierte Fassung sendet nur die Sitzungsbeschreibung, den Verbindungstyp und die Verbindungskennung zurück. Der lokale Vermittlungstest prüft jetzt die drei Felder. Bei einer ausdrücklichen Ablehnung endet der Verbindungsversuch.

Die Browser liefen auf einem Mac. Ausstehend sind getrennte Internetzugänge, echte Mobilgeräte, eine manuelle Prüfung mit Screenreader und der Hörtest.
