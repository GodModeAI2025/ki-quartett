import { Wire, nonce } from './wire.js'
import { cards } from './cards.js'
export function parseCode(raw) {
  const match = raw
    .trim()
    .split('#')
    .pop()
    .match(/^([123])-([a-f0-9]{32})$/)
  if (match) return { seat: Number(match[1]), key: match[2] }
}

export function inviteCode(seat) {
  const prefix = location.protocol === 'file:' ? '' : location.origin + location.pathname + '#'
  return prefix + seat + '-' + nonce()
}

export const cleanName = (str) =>
  typeof str === 'string'
    ? str
        .replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '')
        .trim()
        .slice(0, 16)
    : ''
const number = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
const seat = (n) => number(n, 3)
const id = (n) => n === null || number(n, cards.length - 1)
const seats = (a) => Array.isArray(a) && a.length <= 4 && a.every(seat)
const four = (a, fn) => Array.isArray(a) && a.length === 4 && a.every(fn)
export function validTable(m) {
  if (
    !m ||
    typeof m.auto !== 'boolean' ||
    !number(m.rev, Number.MAX_SAFE_INTEGER) ||
    ![0, 12].includes(m.limit)
  )
    return false
  if (
    !four(
      m.players,
      (p) => p === null || (p && p.name && cleanName(p.name) === p.name && typeof p.ai === 'boolean'),
    )
  )
    return false
  const g = m.game
  if (g === null) return true
  if (
    !g ||
    !seat(g.lead) ||
    !m.players[g.lead] ||
    !number(g.round, Number.MAX_SAFE_INTEGER) ||
    !seats(g.winners) ||
    !four(g.counts, (n) => number(n, cards.length)) ||
    !id(g.own)
  )
    return false
  const r = g.reveal
  return (
    r === null ||
    !!(
      r &&
      four(r.played, id) &&
      number(r.col, 5) &&
      number(r.count, cards.length) &&
      (r.winner === null || seat(r.winner)) &&
      seats(r.next) &&
      typeof r.draw === 'boolean'
    )
  )
}

// Nur Karten-IDs werden übertragen. Alle müssen mit denselben Werten spielen.
const deck = '2027-01-01.2'
export function connect(code, host, events) {
  const { key, seat } = parseCode(code)
  let channel
  const wire = new Wire(
    { id: 'ki-quartett-' + seat, key, host },
    {
      ready: events.ready,
      denied: () => events.down('Die Vermittlung hat abgelehnt. Bitte später erneut versuchen.'),
      status: events.status,
      retry: () => events.down('Platz nicht erreichbar. Bitte eine neue Einladung anfordern.'),
      down: () => events.down('Verbindung getrennt.'),
      up: (dc) => {
        channel = dc
        dc.onmessage = ({ data }) => {
          if (wire.closed || typeof data !== 'string' || data.length > 3000) return
          let msg
          try {
            msg = JSON.parse(data)
          } catch {
            return
          }
          if (!msg || typeof msg !== 'object') return
          if (msg.deck !== deck)
            return events.down('Unterschiedliche Kartendecks. Bitte beide Seiten neu laden und neu einladen.')
          events.receive(msg)
        }
        events.open()
      },
    },
  )
  wire.run().catch((e) => {
    if (!wire.closed) events.down(e.message)
  })
  return {
    end: () => wire.end(),
    send(msg) {
      try {
        channel.send(JSON.stringify({ ...msg, deck }))
      } catch {
        events.down('Übertragung fehlgeschlagen.')
      }
    },
  }
}
