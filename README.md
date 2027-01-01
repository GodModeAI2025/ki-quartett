# KI-Quartett

**[Jetzt spielen](https://godmodeai2025.github.io/ki-quartett/)** · [Partie ansehen](bilder/partie.gif) · [Prüfung](PRUEFUNG.md)

36 KI-Modelle treten in sechs Kategorien an. Du siehst nur deine oberste Karte. Wähle den Wert, mit dem du die anderen schlagen willst.

![Startseite des KI-Quartetts](bilder/start-after.webp)

## Eine Partie starten

- **Sofort gegen KI spielen** startet ein Kurzspiel mit drei Computergegnern. Dafür reicht auch die heruntergeladene `index.html` ohne Internet.
- **Spiel erstellen** öffnet den Tisch. Wähle die Spielart und lade bis zu drei Gäste ein. Jeder Gast braucht seinen eigenen Link. Ohne Webseite verschickst du den angezeigten Code an Gäste, die dieselbe HTML-Datei haben.
- **Spiel beitreten** nimmt einen Link oder Code an. Ein Einladungslink öffnet dieses Formular direkt. Wähle einen Spitznamen und bestätige den Beitritt.
- **Ohne KI** lässt einen Platz leer. Wenn alle da sind, schließe unbenutzte Einladungen und starte die Partie. Insgesamt müssen mindestens zwei Plätze besetzt sein.
- Unter **Kartendeck** siehst du alle Karten. Pfeil links und rechts blättern in der Einzelansicht.

## Was bedeutet ein Kartenwert?

Tippe im Spiel oder im Kartendeck auf das **Fragezeichen neben einem Wert**. Dort stehen Bedeutung und Rechenweg. Nach dem Aufdecken kannst du auch auf den Wert eines Mitspielers tippen. Dann siehst du die Reihenfolge der Werte und den Grund für den Ausgang des Vergleichs.

Die Hilfe löst keinen Zug aus. Im Solospiel wartet die KI, während du liest. Im Mehrspielermodus läuft die Partie für die anderen weiter. Unter **Spielregeln** kannst du alle sechs Kategorien nachschlagen.

### Messstand vom 1. Januar 2027

Das Deck rechnet mit den Werten in `src/measurements.js`. Die Daten sind in der HTML-Datei enthalten. Spielen löst keine Messung aus. Ersetzt eine neue Messreihe einen alten Wert für Intelligenz, Tempo oder Preis, steht der vorige Wert in der Hilfe.

- **Geschwindigkeit** lässt sich bei 34 Karten aus den Messreihen nachrechnen. Öffne „Wie wurde gemessen?“ für die Umgebung. Die Anfragen liefen aus der US-Region us-central1 unter paralleler Last. Das Zeitfenster umfasst bis zu fünf Tage. Wartezeit und Denktokens zählen mit, die Ausführungszeit externer Werkzeuge entfällt. Vergleiche bei 15 Karten mehrere Dienste. Die Auslastung einzelner Server und die Hardware hinter den APIs sind unbekannt.
- **Intelligenz** ergibt sich bei 26 Karten aus neun Tests mit zehn Teilwerten. Das Spiel gewichtet Wissensarbeit, Programmieren, Wissenschaft und allgemeine Aufgaben mit je 25 Punkten. Für den Paarvergleich setzt es auf seiner eigenen Skala 500 Elo mit 0 und 2.500 Elo mit 100 gleich. Rundungsdifferenzen und Abweichungen vor dem Runden sind möglich. Acht weitere Karten zeigen die verfügbaren Tests neben dem bisherigen Kartenwert.
- **Preis pro Aufgabe** zeigt bei denselben 26 Karten fünf gewichtete Kostenbestandteile. „Anteil der neun Tests“ zeigt die gleiche Summe nach Aufgaben geordnet. Eingabe, Cache und Ausgabe haben eigene Tarife. Die Messdaten enthalten keine vollständigen Abrechnungen einzelner Anfragen.
- **Transparenz** wird für 13 Karten aus Modellzugang, Trainingsdaten und Verfahren berechnet. Für die Daten zählt das Mittel der Punkte aus Grundtraining und Nachtraining. Karte D3 kommt mit 6 + 3 + 6 auf 15 von 18 möglichen Punkten, gerundet 83 von 100. E4 und H4 haben nur den Endwert. Die übrigen Karten haben hier keine Angabe.
- **Veröffentlichung** vergleicht Jahr und Monat der jeweiligen Version. Für Apertus 1.5 zählt Juli 2026.
- **Prompts pro Woche** sind tarifabhängige Richtwerte. Die Karten verwenden, wo verfügbar, den Vergleichstarif Pro (2×). Für Grok 5 ist kein passendes Kontingent belegt.

Bei Apertus 1.5 und Qwen 3.8 Flash sind die zusätzlich gezeigten Messungen wegen anderer Testbedingungen getrennt aufgeführt. Die bisherigen Werte bleiben dort für Tempo, Intelligenz und Preis bestehen. Fehlende Angaben werden nicht geschätzt.

## Die Regeln

Der Gastgeber beginnt. Der höchste Wert gewinnt, auch beim Preis. Bei der Veröffentlichung gewinnt der jüngste Monat. Unbegrenzt liegt über jeder Zahl. Fehlende Angaben verlieren gegen jeden bekannten Wert. Die Werte sind für das Spiel festgelegt und können von heutigen Tarifen und Messergebnissen abweichen.

Bei Gleichstand legen die Führenden in derselben Kategorie nach. Wer keine Karte zum Nachlegen hat, scheidet aus dem Stechen aus. Kann niemand nachlegen, entscheidet das Los unter den Führenden. Der Sieger bekommt den ganzen Stich gemischt unter seinen Stapel.

**Ihr wählt reihum.** Nach jedem entschiedenen Stich wählt der nächste Platz mit Karten, unabhängig davon, wer gewonnen hat. Solange alle vier im Spiel sind, wählt der Gastgeber bei Stich 1, 5 und 9. Ein Stechen gehört noch zum selben Stich.

**Klassisch** endet, sobald jemand alle 36 Karten besitzt. **Kurzspiel** endet spätestens nach zwölf Stichen. Dann gewinnt der größte Stapel. Den Sieg können sich mehrere Personen teilen.

## Verbindung

Einladung und Beitritt nutzen PeerJS zur Vermittlung und Google STUN für die Verbindungssuche. Gespielt wird direkt zwischen den Browsern über WebRTC. Andere Teilnehmer am Tisch sehen den gewählten Namen. Verbindungsdaten können die Netzwerkadresse offenlegen. Gib deinen Link nur an die gewünschte Person weiter. Eine benutzte Einladung ist verbraucht.

Alle Teilnehmer brauchen dieselbe Deckversion. Bei unterschiedlichen Werten müssen beide Seiten neu laden und eine neue Einladung verwenden. Der Gastgeber verwaltet die Stapel und muss die Seite offen lassen. Verlässt ein Gast die laufende Partie, übernimmt eine KI. Verlässt der Gastgeber die Partie, endet der Tisch. In Netzen, die direkte Verbindungen sperren, kann der Beitritt scheitern. Es gibt keinen Relay-Server. Die Partie bleibt im Arbeitsspeicher.

## Entwicklung

Mit Node.js 24 im Projektordner ausführen.

```sh
npm ci --ignore-scripts
npm run build
npm test
npx playwright install chromium firefox webkit
npm run qa
npm run online
```

Der Build erzeugt eine einzelne HTML-Datei mit den Motiven, der Schrift, dem Spiel und dem Verbindungsmodul. Die Lizenztexte für Barlow und die eingebetteten Bibliotheken stehen im Ordner `vendor` und in der HTML-Datei.

Die Computergegner zählen für jeden bekannten Wert die schwächeren Karten im gesamten Deck, addieren jeweils eine Zufallszahl von 0 bis unter 10 und wählen die höchste Summe. Beim Vergleich zählt nur der Kartenwert. Die Computergegner sehen keine fremden Hände und nutzen keinen KI-Dienst.
