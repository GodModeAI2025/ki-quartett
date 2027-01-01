import { cards, categories } from './cards.js'

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export function deal(seats, limit = 0) {
  const hands = [[], [], [], []]
  shuffle(cards.map((_, i) => i)).forEach((id, i) => hands[seats[i % seats.length]].push(id))
  return { hands, limit, lead: 0, round: 1, pool: [], reveal: null, winners: [] }
}

// KI bewertet ihre Karte nur gegen das gesamte bekannte Deck.
export function choice(id) {
  const strength = cards[id].stats.map((val, i) =>
    val === null ? -1 : cards.filter((c) => (c.stats[i] ?? -1) < val).length + Math.random() * 10,
  )
  return strength.indexOf(Math.max(...strength))
}

function compare(g, col, players) {
  const played = g.hands.map((hand, s) => (players.includes(s) ? hand.shift() : null))
  for (const s of players) g.pool.push(played[s])
  const value = (s) => cards[played[s]].stats[col] ?? -1
  const best = Math.max(...players.map(value))
  const tied = players.filter((s) => value(s) === best)
  const next = tied.filter((s) => g.hands[s].length)
  const draw = !next.length && tied.length > 1
  const winner = next.length > 1 ? null : (next[0] ?? shuffle(tied)[0])
  g.reveal = { col, played, winner, next: winner === null ? next : [], count: g.pool.length, draw }
  if (winner === null) return
  g.hands[winner].push(...shuffle(g.pool))
  g.pool = []
  // Ein Stechen gehört noch zum ursprünglichen Zug. Erst der entschiedene Stich gibt die Wahl weiter.
  do {
    g.lead = (g.lead + 1) % g.hands.length
  } while (!g.hands[g.lead].length)
  const max = Math.max(...g.hands.map((h) => h.length))
  if (g.round === g.limit || g.hands.filter((h) => h.length).length === 1)
    g.winners = g.hands.flatMap((h, s) => (h.length === max ? [s] : []))
}

export function pick(g, seat, col) {
  if (g.reveal || seat !== g.lead || !Number.isInteger(col) || col < 0 || col >= categories.length)
    return false
  compare(
    g,
    col,
    g.hands.flatMap((h, s) => (h.length ? [s] : [])),
  )
  return true
}

export function advance(g) {
  const r = g.reveal
  if (!r || g.winners.length) return
  if (r.next.length) compare(g, r.col, r.next)
  else {
    g.round++
    g.reveal = null
  }
}

// Nur dieses Teilbild geht über die Verbindung. Fremde Stapel bleiben verdeckt.
export function view(g, seat) {
  return {
    lead: g.lead,
    round: g.round,
    counts: g.hands.map((h) => h.length),
    own: g.reveal ? null : (g.hands[seat][0] ?? null),
    reveal: g.reveal,
    winners: g.winners,
  }
}
