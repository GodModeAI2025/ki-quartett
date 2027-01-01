# Prüfung vom 1. Januar 2027

`index.html` hat 2.410.351 Byte. SHA-256 `66f375322ac991e1ce84eb3af9b2dce060250ea92fc9d3944b817a5a3c936122`.

- `npm test` prüft den Build, das Deck, verdeckte Hände, ungültige Eingaben, die Rangfolge, den Zugwechsel über leere Plätze hinweg, Stechen und den Kartenbestand in 150 simulierten Partien.
- `npm run qa` öffnete die HTML-Datei und die lokale Webseite in Chromium 161, Firefox 162 und WebKit 27.2. Start, Kartenansicht, Regeln, ungültiger Beitritt, Tisch mit zwei Plätzen, Kurzspiel mit vier Plätzen, Vergleich und Weiterklicken liefen durch. Die Website nutzte einen simulierten Touchscreen mit 375 × 812 Pixeln. In Chromium meldete axe bei den getesteten Ansichten keine Verstöße in den geprüften WCAG-A- und AA-Regeln. Das ist keine vollständige Prüfung der Barrierefreiheit.
- Die Hilfe zeigte alle sechs Kategorien mit dem Wert der aktuellen Karte. Das Schließen ließ die Hand und die Zugauswahl unverändert. Im Deck blätterte die Pfeiltaste bei offener Erklärung keine Karte weiter. Beim Vierertest konnten Gastgeber und Gast ihre Hilfe öffnen, ohne sie anderen Spielern einzublenden.
- `npm run online` spielte eine Partie in vier separaten Chromium-Profilen mit lokal nachgebildeter Vermittlung und echten Datenkanälen. Die Reihenfolge der aktiven Plätze, verdeckte Karten, alle Stiche und Endstand wurden abgeglichen. Die Revanche, der Ersatz eines Gastes durch eine KI und der Ausstieg des Gastgebers funktionierten. Für einen gezielten Durchlauf über die öffentliche Vermittlung gibt es die Umgebungsvariable `LIVE=1`. Über `URL_GAME` lässt sich die Spielseite vorgeben.
- `node tests/preview.js` erzeugt zwölf Bilder eines reproduzierbaren Kurzspiels mit 1280 × 800 Pixeln in Chromium. Die gezeigten Eingaben beginnen mit dem Tisch und der Wahl des Kurzspiels. Im ersten Stich wird Intelligenz gewählt. Der Test prüft die erneute Wahl bei Stich 5 und 9. Pico gewann mit 20 Karten. Danach startete die Revanche.
- [Vorher](bilder/start-before.webp) und [nachher](bilder/start-after.webp) zeigen den Einstieg aus demselben Test. Der Kartenfächer zeigt jetzt zwei der jüngsten Modelle. [Die Spielvorschau](bilder/partie.gif) zeigt die Auswahl und Auflösung der ersten fünf Kartenvergleiche.

## Zugwechsel und Kartenwerte

- In einer eigenen Testpartie mit festem Mischablauf und drei KIs konnte der Mensch nach dem ersten verlorenen Stich bis zum Ende keine Kategorie mehr wählen. Mit der neuen Regel kam er bei Stich 1, 5 und 9 dran. Ohne manuelles Weiterklicken war die Karte in Chromium, Firefox und WebKit bei Stich 5 wieder spielbar. Die offene Erklärung hielt das Solospiel an.
- Alle 216 Spielwerte stimmen mit der vorherigen Fassung überein. Für die Transparenz prüft der Test 13 berechnete Kartenwerte sowie zwei Karten mit einem bekannten Endwert ohne Teilwerte. Der Browsertest öffnet unter anderem die Rechnung mit einem halben Punkt, die Hilfe bei fehlenden Angaben und die sortierten Geschwindigkeiten im aktuellen Stich.

## Verbindungsaufbau

Beim Test der ersten Fassung schloss die öffentliche Vermittlung den Kanal nach der Antwort des Gastgebers mit Code 1008. Die Antwort enthielt zusätzlich die Kanaloptionen des Angebots. Die korrigierte Fassung sendet nur die Sitzungsbeschreibung, den Verbindungstyp und die Verbindungskennung zurück. Der lokale Vermittlungstest prüft jetzt die drei Felder. Bei einer ausdrücklichen Ablehnung endet der Verbindungsversuch.

Die Browser liefen auf einem Mac. Ausstehend sind getrennte Internetzugänge, echte Mobilgeräte, eine manuelle Prüfung mit Screenreader und der Hörtest.
