import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, categories, display, benchmarks, sum } from '../src/cards.js'
import { deal, view, choice, pick, advance } from '../src/game.js'
import { cleanName, parseCode, validTable } from '../src/network.js'

test('36 verschiedene Modelle in neun vollständigen Quartetten', () => {
  assert.equal(cards.length, 36)
  assert.equal(new Set(cards.map((c) => c.name)).size, 36)
  assert.deepEqual(
    cards.slice(-4).map((c) => c.name),
    ['Claude Opus 5.6', 'Claude Sonnet 5.6', 'Grok 5', 'GPT-6.3 Astra'],
  )
  for (const [id, c] of cards.entries()) {
    assert.equal(c.code, 'ABCDEFGHI'[Math.floor(id / 4)] + ((id % 4) + 1))
    assert.equal(c.stats.length, 6)
    for (const [col, v] of c.stats.entries()) assert(!/undefined|NaN/.test(display(v, col)))
  }
})
test('Transparenz ergibt den bisherigen Kartenwert, auch bei halben Punkten', () => {
  const scored = cards.filter((c) => c.openness)
  assert.deepEqual(
    scored.map((c) => c.stats[3]),
    [33, 83, 83, 39, 33, 39, 53, 53, 44, 28, 33, 44, 44],
  )
  for (const { openness } of scored) assert(openness.every((v) => v >= 0 && v <= 6))
  assert.deepEqual(
    cards.filter((c) => c.stats[3] !== null && !c.openness).map((c) => c.code),
    ['E4', 'H4'],
  )
})
test('Messreihen vom 01.01.2027 ergeben die publizierten gerundeten Werte', () => {
  const measured = cards.filter((c) => c.data)
  assert.equal(sum(benchmarks.map(([, weight]) => weight)), 100)
  assert.deepEqual(
    measured.map((c) => c.stats[1]),
    [
      108, 120, 161, 255, 63, 79, 71, 142, 115, 77, 196, 328, 244, 121, 354, 165, 105, 145, 81, 174, 76, 108,
      59, 78, 131, 37, 67, 74, 278, 90, 122, 165, 120, 46,
    ],
  )
  const full = measured.filter((c) => !c.data.tests.includes(null))
  assert.deepEqual(
    full.map((c) => c.stats[0]),
    [62, 55, 52, 34, 54, 47, 24, 59, 55, 51, 35, 40, 13, 24, 27, 37, 26, 43, 43, 34, 31, 39, 65, 59, 60, 61],
  )
  assert.deepEqual(
    full.map((c) => c.stats[2]),
    [
      32.67, 12.22, 12.24, 2.28, 1.14, 1.08, 0.27, 10.79, 8.74, 3.72, 2.15, 8.32, 0.7, 1.79, 0.32, 9.25, 1.26,
      1.8, 4.55, 14.48, 0.69, 2.38, 11.54, 7.96, 6.97, 9.33,
    ],
  )
  for (const { data, stats, previous } of cards) {
    if (!data || data.tests.includes(null)) assert.equal(stats[0], previous[0])
    if (!data?.costs) assert.equal(stats[2], previous[2])
    else {
      assert.equal(data.byTest.length, 9)
      assert.equal(Number(sum(data.byTest).toFixed(2)), stats[2])
      assert(Math.abs(sum(data.byTest) - sum(data.costs)) < 0.00001)
    }
    if (data) assert.equal(data.tests.length, benchmarks.length)
  }
  assert.deepEqual(
    cards.slice(-4).map((c) => c.stats[5]),
    [120, 240, null, 60],
  )
})
test('Geheime Karten, Plätze und Eingaben', () => {
  const g = deal([0, 2, 3])
  assert.deepEqual(view(g, 2), {
    lead: 0,
    round: 1,
    counts: [12, 0, 12, 12],
    own: g.hands[2][0],
    reveal: null,
    winners: [],
  })
  for (const c of [-1, 6, 0.5, null, '3']) assert.equal(pick(g, 0, c), false)
  assert(!pick(g, 3, 2))
  assert(pick(g, 0, 2))
  assert(!pick(g, 0, 1))
  assert.equal(view(g, 2).own, null)
  assert.equal(cleanName('  <Max🙈>  '), 'Max')
  assert(!parseCode('0-' + 'f'.repeat(32)))
  assert(!parseCode('3-' + 'g'.repeat(32)))
  assert.equal(parseCode('https://test.invalid/#2-' + 'f'.repeat(32)).seat, 2)
  assert(!validTable({ players: [], rev: 1, limit: 0, game: null }))
})
test('Preise, k. A., Datum und unbegrenzte Prompts', () => {
  for (const [a, b, col] of [
    [0, 31, 2],
    [3, 11, 5],
    [19, 4, 3],
    [35, 0, 4],
    [12, 19, 0],
  ]) {
    const g = deal([0, 1])
    g.hands = [[a], [b], [], []]
    pick(g, 0, col)
    assert.deepEqual(g.winners, [0])
  }
})
test('Auch nach einer Niederlage wählt jeder reihum, leere Plätze werden übersprungen', () => {
  for (const limit of [0, 12]) {
    const g = deal([0, 2, 3], limit)
    g.hands = [[18, 19, 17, 3], [], [8, 11, 12, 14], [0, 32, 1, 2]]
    for (const seat of [0, 2, 3]) {
      assert.equal(g.lead, seat)
      assert(pick(g, seat, 0))
      assert.equal(g.reveal.winner, 3)
      advance(g)
    }
    assert.equal(g.lead, 0)
    assert(pick(g, 0, 1))
  }
})
test('Stechen bleibt beim selben Stich und verbraucht keinen zusätzlichen Zug', () => {
  const g = deal([0, 1, 2])
  g.hands = [[4, 8, 10], [0, 2, 6], [1, 32, 12], []]
  pick(g, 0, 0)
  assert.deepEqual(g.reveal.next, [0, 1])
  advance(g)
  assert.equal(g.reveal.winner, 0)
  assert.equal(g.reveal.count, 5)
  assert.deepEqual(g.hands[2], [32, 12])
  advance(g)
  assert.equal(g.lead, 1)
  assert.equal(g.round, 2)
})
test('Wer die letzte Karte verliert, wird bei der nächsten Wahl ausgelassen', () => {
  const g = deal([0, 1, 3])
  g.hands = [[0, 5], [2], [], [8, 9]]
  pick(g, 0, 0)
  advance(g)
  assert.equal(g.lead, 3)
  assert(pick(g, 3, 0))
})
test('Kein Nachlegen möglich oder nur noch eine Person', () => {
  const g = deal([0, 1])
  g.hands = [[0], [4], [], []]
  pick(g, 0, 0)
  assert(g.reveal.draw)
  assert.equal(g.winners.length, 1)
  const h = deal([0, 1])
  h.hands = [[0], [4, 31], [], []]
  pick(h, 0, 0)
  assert.deepEqual(h.winners, [1])
})
test('Vollständige Partien mit zwei bis vier Spielern behalten alle Karten', () => {
  for (const seats of [
    [0, 2],
    [0, 1, 3],
    [0, 1, 2, 3],
  ])
    for (let run = 0; run < 50; run++) {
      const g = deal(seats, run % 2 ? 12 : 0)
      const players = g.hands.map((h) => (h.length ? { name: 'Test', ai: true } : null))
      while (!g.winners.length) {
        assert(g.round <= 5000)
        if (g.reveal) advance(g)
        else {
          const col = choice(g.hands[g.lead][0])
          assert(categories[col])
          assert(pick(g, g.lead, col))
        }
        const all = g.hands.flat().concat(g.pool)
        assert.equal(all.length, 36)
        assert.equal(new Set(all).size, 36)
        assert(validTable({ auto: true, players, limit: g.limit, rev: 1, game: view(g, 0) }))
      }
      if (!g.limit) assert.equal(g.hands[g.winners[0]].length, 36)
      else assert(g.round <= 12)
    }
})
