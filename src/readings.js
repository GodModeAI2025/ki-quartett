import { benchmarks, display, speedResult, sum, weightedScore, eloPercent } from './cards.js'

const number = (v, digits = 6) => v.toLocaleString('de-DE', { maximumFractionDigits: digits })
const rows = (items) =>
  `<dl class="measures">${items.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
const more = (title, body) => `<details><summary>${title}</summary>${body}</details>`
const result = (line) => `<div class="math">${line}</div>`

function speed({ speed, median, others = [] }, value) {
  const count = speed.length + others.length
  const lines = speed.map((run) => {
    const [host, short, medium, long, multi, wait] = run
    const single = [short, medium, long].filter((v) => v !== null)
    const inputs = single.map((v) => number(v)).join(' + ')
    return `<h4>${host}</h4>
    ${rows([
      ['1.000 Eingabetokens', number(short)],
      ['10.000 Eingabetokens', number(medium)],
      ['100.000 Eingabetokens', long === null ? 'nicht gemessen' : number(long)],
      ['Mehrstufig · 3 Aufgabenarten', number(multi)],
    ])}
    ${result(`(${inputs} + 3 × ${number(multi)}) ÷ ${single.length + 3} ≈ ${number(speedResult(run))} tok/s${speed.length === 1 ? ` → ${value} tok/s` : ''}`)}
    <p>Bis zum ersten sichtbaren Antworttoken vergingen im Mittel ${number(wait)} s. Diese Zeit ist schon enthalten.</p>`
  })
  const total =
    speed.length === 2
      ? result(`(${speed.map((run) => number(speedResult(run))).join(' + ')}) ÷ 2 ≈ ${value} tok/s`)
      : ''
  const comparison = others.length
    ? more(
        'Vergleich der Dienste',
        rows(
          [...others, ...speed.map((run) => [run[0], speedResult(run)])]
            .sort((a, b) => a[1] - b[1])
            .map(([host, v]) => [host, number(v, 3) + ' tok/s']),
        ),
      )
    : ''
  const context = more(
    'Wie wurde gemessen?',
    `<p><b>Eine Anfrage</b> · Ausgabetokens inklusive Denktokens ÷ Sekunden vom Absenden bis zum letzten Token. Auch Netz und Wartezeit zählen. Bei mehreren Schritten entfällt die Laufzeit externer Werkzeuge.</p>
    <p><b>Umgebung</b> · Parallele Anfragen aus Google Cloud Run in us-central1 (USA). Der Dienst betreibt das Modell. Grafikprozessor, genaue Auslastung und Zahl paralleler Nutzer sind unbekannt. Auf deinem Gerät kann das Tempo anders ausfallen.</p>
    <p><b>Messfenster</b> · Es zählen die verfügbaren Läufe der letzten fünf Tage. Pro Testlauf zählt je Aufgabenart der Median, also die Mitte der sortierten Ergebnisse. Die Tabelle zeigt die Mittelwerte dieser Mediane. Einzelne Anfrageprotokolle sind nicht veröffentlicht.</p>
    <p><b>Gewichtung im Spiel</b> · Jede gemessene Eingabelänge zählt einmal. Der zusammengefasste Wert für Programmieren, Wissensarbeit und Automatisierung zählt dreimal. Fehlende Längen entfallen auch im Divisor.</p>`,
  )
  return `<p>${median ? `Median aus ${count} ${count === 1 ? 'Dienst' : 'Diensten'}. ${speed.length === 2 ? 'Es zählt das Mittel der beiden mittleren Werte.' : 'Es zählt der mittlere Wert.'}` : 'Es zählt der reguläre API-Zugang des Anbieters.'} Fünf Tage Messfenster, parallele Anfragen, Wartezeit eingeschlossen. Alle Werte in tok/s.</p>
    ${context}${lines.join('')}${total}${comparison}`
}

function intelligence({ tests }, value) {
  const complete = !tests.includes(null)
  const parts = tests.map((v, i) => (v === null ? null : weightedScore(v, i)))
  const groups = ['Wissensarbeit', 'Programmieren', 'Wissenschaft', 'Allgemeine Aufgaben']
  const totals = [parts.slice(0, 3), parts.slice(3, 5), parts.slice(5, 7), parts.slice(7)].map((group) =>
    group.includes(null) ? null : sum(group),
  )
  const list = benchmarks.map(([label, weight], i) => {
    const v = tests[i]
    if (v === null) return [label, 'fehlt']
    const input = i === 0 ? number(eloPercent(v)) : number(v)
    return [label, `${input} × ${weight} %<br>≈ ${number(parts[i])} P.`]
  })
  return `<p>Testreihe 5.1.1 · Vier Bereiche zählen je 25 Punkte. Für jeden Test multipliziert das Spiel das Ergebnis auf der 100er-Skala mit seinem Gewicht.</p>
    ${rows(groups.map((label, i) => [label, totals[i] === null ? 'unvollständig' : number(totals[i]) + ' / 25']))}
    ${complete ? result(totals.map((v) => number(v)).join(' + ') + ' ≈ ' + value + ' Punkte') : '<p><b>Bisheriger Kartenwert.</b> Die neuere Reihe ist lückenhaft. Ihre Teilwerte dienen nur zum Vergleich. Fehlende Tests zählen nicht als null.</p>'}
    ${more(
      'Einzeltests und Gewichtung',
      `<p>Briefcase vergleicht je zwei Antworten. Auf der Spielskala entsprechen 500 Elo 0 Punkten und 2.500 Elo 100 Punkten. Werte außerhalb dieser Grenzen werden auf 0 oder 100 begrenzt.</p>
      ${result(`(${number(tests[0])} − 500) ÷ 20 = ${number((tests[0] - 500) / 20)}${tests[0] < 500 ? ' → 0' : ''}`)}
      <p>Die anderen Werte sind Prozentwerte. Für Omniscience zählt neben der Genauigkeit auch 100 % minus der Halluzinationsrate. Die Spielskala ist eine eigene Umrechnung. Sie kann vor dem Runden vom veröffentlichten Index abweichen. Das Spiel rundet die Summe auf ganze Punkte.</p>${rows(list)}`,
    )}`
}

function price({ billing, rates, costs, byTest }, value) {
  const tests = [...benchmarks.slice(0, 7), ['Omniscience', 15], benchmarks[9]]
  const prices = rows(
    ['Neue Eingabe', 'Aus dem Cache gelesen', 'Ausgabe'].map((label, i) => [label, number(rates[i]) + ' $']),
  )
  return `<p>${billing} · Testreihe 5.1.1</p>
    ${
      costs
        ? `<p>Durchschnittliche Kosten je Aufgabe in US-Dollar. Die Beträge enthalten bereits die Gewichte der Tests.</p>
    ${rows(['Neue Eingabe', 'Cache lesen', 'Cache schreiben', 'Denktokens', 'Antworttokens'].map((label, i) => [label, number(costs[i]) + ' $']))}
    ${result(`Summe ${number(sum(costs))} $ ≈ ${display(value, 2)}`)}
    ${more(
      'Anteil der neun Tests',
      `<p>Dieselbe Summe nach Aufgaben aufgeteilt. Die Prozentzahl gibt das Gewicht des Tests an. Die Dollarbeträge sind bereits gewichtet.</p>
    ${rows(tests.map(([label, weight], i) => [label + ' · ' + weight + ' %', number(byTest[i]) + ' $']))}
    ${result(`Gerundet ${display(Number(sum(byTest).toFixed(2)), 2)}`)}<p>Die Einzelbeträge sind auf sechs Nachkommastellen gerundet.</p>`,
    )}`
        : '<p><b>Bisheriger Kartenwert.</b> Der Verbrauch je Aufgabe fehlt. Aus den Tarifen allein lässt sich der Preis pro Aufgabe nicht berechnen.</p>'
    }
    ${more(
      'Tarife und Berechnung',
      `<p>Tarife in US-Dollar für jeweils eine Million Tokens</p>${prices}
    <p>Für jede Kostenart wird die Zahl der Tokens mit dem Tarif multipliziert und durch eine Million geteilt. Wiederverwendete Eingaben aus dem Zwischenspeicher (Cache) werden separat abgerechnet.</p>
    <p>Je Test werden die Kosten durch die Aufgabenzahl geteilt und mit dem Gewicht aus „Intelligenz“ multipliziert. Dann werden die Beiträge addiert. Die einzelnen Anfragen und manche Sondertarife fehlen. Die Kosten lassen sich aus den veröffentlichten Teilbeträgen nachrechnen.</p>`,
    )}`
}

const additional = {
  E4: [
    'Ohne Denkmodus lag Apertus 1.5 70B im Wissenstest MMLU bei 76,5 % und bei MMLU-Pro bei 56,4 %. Diese Tests allein ergeben keinen vergleichbaren Gesamtwert.',
    'Für die 76 tok/s fehlt die Messumgebung. Ein separater Test auf einer NVIDIA RTX PRO 6000 Blackwell (Stand November 2026) ergab bei maximaler Textausgabe ohne Anlaufzeit 29 tok/s für eine Anfrage und 1.163 tok/s insgesamt bei 64 parallelen Anfragen. Das sind im Schnitt rund 18,2 pro Anfrage.',
    'Für dieses Modell fehlen ein vergleichbarer API-Tarif und der Verbrauch der Testaufgaben. Lokale Hardwarekosten hängen vom Betrieb ab.',
  ],
  H4: [
    'Der vollständige Test für die gehostete Version fehlt. Die Daten von Flash-Next lassen sich nicht eindeutig dieser Karte zuordnen.',
    'Der Messrahmen für 97 tok/s fehlt. Zwei Zugänge bei Alibaba Cloud International zeigten am 01.01.2027 beim Abruf 65 und 47 tok/s. Diese Durchsatzwerte beruhen auf einem anderen Verfahren.',
    'Alibaba Cloud International berechnet je Million Tokens 0,15 $ für Eingaben, 0,016 $ für Cache-Lesen und 0,47 $ für Ausgaben. Für den Kartenwert fehlt der Verbrauch je Aufgabe.',
  ],
}

export function reading(card, i) {
  const { code, data, stats, previous } = card
  if (!data)
    return `<div class="example"><h3>${stats[i] === null ? 'Andere Messdaten' : 'Bisheriger Kartenwert'}</h3>${additional[code][i]}</div>`
  const old = stats[i] === previous[i] ? '' : ` · zuvor ${display(previous[i], i)}`
  return `<section class="measure"><h3>So entsteht der Wert</h3>
    <p class="stamp">Abruf 01.01.2027 · Modus ${data.mode}${old}</p>
    ${[intelligence, speed, price][i](data, stats[i])}</section>`
}
