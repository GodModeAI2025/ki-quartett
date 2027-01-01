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

Tippe im Spiel oder im Kartendeck auf das **Fragezeichen neben einem Wert**. Du siehst eine Erklärung, den Wert dieser Karte und ein Beispiel für den Vergleich. Die Hilfe löst keinen Zug aus. Im Solospiel wartet die KI, während du liest. Im Mehrspielermodus läuft die Partie für die anderen weiter. Unter **Spielregeln** kannst du alle sechs Kategorien nachschlagen.

## Die Regeln

Der Gastgeber beginnt. Der höchste Wert gewinnt, auch beim Preis. Bei der Veröffentlichung gewinnt der jüngste Monat. Unbegrenzt liegt über jeder Zahl. Fehlende Angaben verlieren gegen jeden bekannten Wert. Die Werte sind für das Spiel festgelegt und können von heutigen Tarifen und Messergebnissen abweichen.

Bei Gleichstand legen die Führenden in derselben Kategorie nach. Wer keine Karte zum Nachlegen hat, scheidet aus dem Stechen aus. Kann niemand nachlegen, entscheidet das Los unter den Führenden. Der Sieger bekommt den ganzen Stich gemischt unter seinen Stapel und wählt die nächste Kategorie.

**Klassisch** endet, sobald jemand alle 36 Karten besitzt. **Kurzspiel** endet spätestens nach zwölf Stichen. Dann gewinnt der größte Stapel. Den Sieg können sich mehrere Personen teilen.

## Verbindung

Einladung und Beitritt nutzen PeerJS zur Vermittlung und Google STUN für die Verbindungssuche. Gespielt wird direkt zwischen den Browsern über WebRTC. Andere Teilnehmer am Tisch sehen den gewählten Namen. Verbindungsdaten können die Netzwerkadresse offenlegen. Gib deinen Link nur an die gewünschte Person weiter. Eine benutzte Einladung ist verbraucht.

Der Gastgeber verwaltet die Stapel und muss die Seite offen lassen. Verlässt ein Gast die laufende Partie, übernimmt eine KI. Verlässt der Gastgeber die Partie, endet der Tisch. In Netzen, die direkte Verbindungen sperren, kann der Beitritt scheitern. Es gibt keinen Relay-Server. Die Partie bleibt im Arbeitsspeicher.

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

Der Build erzeugt eine einzelne HTML-Datei mit den Motiven, der Schrift, dem Spiel und dem Verbindungsmodul. Die Lizenztexte für Barlow und die eingebetteten Bibliotheken stehen im Ordner `vendor` und in der HTML-Datei. Die Computergegner schätzen die Stärke ihrer Karte anhand des gesamten Kartendecks. Sie sehen keine fremden Hände und nutzen keinen KI-Dienst.
