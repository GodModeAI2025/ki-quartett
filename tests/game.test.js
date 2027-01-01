import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, categories, display } from '../src/cards.js'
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
test('Stechen nur unter Führenden, Pot bleibt, Sieger eröffnet', () => {
  const g = deal([0, 1, 2])
  g.hands = [[4, 2, 10], [8, 0, 6], [1, 32, 12], []]
  pick(g, 0, 0)
  assert.deepEqual(g.reveal.next, [0, 1])
  advance(g)
  assert.equal(g.reveal.winner, 1)
  assert.equal(g.reveal.count, 5)
  assert.deepEqual(g.hands[2], [32, 12])
  advance(g)
  assert.equal(g.lead, 1)
  assert.equal(g.round, 2)
})
test('Kein Nachlegen möglich oder nur noch eine Person', () => {
  const g = deal([0, 1])
  g.hands = [[0], [32], [], []]
  pick(g, 0, 0)
  assert(g.reveal.draw)
  assert.equal(g.winners.length, 1)
  const h = deal([0, 1])
  h.hands = [[0], [32, 31], [], []]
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
