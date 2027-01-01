import { $, escape, btn, icon, art, card, landing, dialog, gallery, detail, rules, explain } from './ui.js'
import { cards, categories, display } from './cards.js'
import { deal, view, choice, pick, advance } from './game.js'
import { cleanName, connect, parseCode, inviteCode, validTable } from './network.js'

$('[data-act=deck]').innerHTML = icon('deck') + '<span>Kartendeck</span>'
$('[data-act=rules]').innerHTML = icon('rules') + '<span>Spielregeln</span>'
for (const b of document.querySelectorAll('nav button')) b.ariaLabel = b.textContent
let audio,
  sound = true
function soundIcon() {
  const b = $('[data-act=audio]')
  b.innerHTML = icon(sound ? 'sound' : 'mute')
  b.title = b.ariaLabel = sound ? 'Ton ausschalten' : 'Ton einschalten'
}
soundIcon()
function clickSound() {
  if (!sound || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    const n = audio.createBuffer(1, 2700, audio.sampleRate)
    const out = n.getChannelData(0)
    for (let i = 0; i < out.length; i++) out[i] = (Math.random() - 0.5) * 0.11 * (1 - i / out.length) ** 4
    const node = audio.createBufferSource()
    node.buffer = n
    node.connect(audio.destination)
    node.start()
  } catch {
    sound = false
    soundIcon()
  }
}

const main = $('#main'),
  modal = $('#modal'),
  explanation = $('#explanation')
const botNames = ['', 'Nova', 'Pico', 'Orbit']
const bot = (i) => ({ name: botNames[i], ai: true })
const nameBox = (value, hint) =>
  `<label class="name">Dein Name<input id="name" autocomplete="off" maxlength="16" value="${escape(value)}" placeholder="${hint}"></label>`
const returnButton = () => btn('home', icon('back') + ' Zurück', 'quick')
const primary = (id, label) => btn(id, label + icon('arrow'), 'primary')
let mode = 'home',
  me = 0,
  game,
  table,
  human = '',
  joinCode = '',
  links = {},
  rev = 0,
  timer,
  feedback,
  auto = true
function notify(message) {
  clearTimeout(feedback)
  $('#status').textContent = message
  feedback = setTimeout(() => ($('#status').textContent = ''), 4500)
}
function render(html, focus = true) {
  main.innerHTML = html
  if (focus && !modal.open && !explanation.open) {
    const target = main.querySelector('h1,h2')
    if (target) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    window.scrollTo(0, 0)
  }
}
function drop(s) {
  const link = links[s]
  if (!link) return
  delete links[s]
  clearTimeout(link.wait)
  link.end()
}
function reset() {
  clearTimeout(timer)
  for (const s in links) drop(s)
  mode = 'home'
  me = 0
  game = table = null
  auto = true
  explanation.close()
  modal.close()
  notify('')
}
function home() {
  reset()
  landing()
  window.scrollTo(0, 0)
}
function askLeave() {
  if (mode === 'home') return
  if (mode === 'join' || (!Object.keys(links).length && (!game || game.winners.length))) return home()
  dialog(
    'Tisch verlassen?',
    `<p>${me ? 'Eine KI kann deinen Platz übernehmen.' : Object.keys(links).length ? 'Du schließt damit den Tisch für alle.' : 'Die aktuelle Partie endet.'}</p><div class="confirm">${btn('close', 'Bleiben', 'small')}${btn('leave', 'Verlassen', 'small')}</div>`,
  )
}
function create(quick = false) {
  reset()
  mode = 'lobby'
  table = {
    players: [{ name: human || 'Spieler 1', ai: false }, bot(1), bot(2), bot(3)],
    limit: quick ? 12 : 0,
    game: null,
  }
  if (quick) start()
  else lobby()
}

const person = (p, s) => `<span class="avatar p${s}">${p?.ai ? icon('bot') : s + 1}</span>`
function lobby(keep = false) {
  const { players, limit } = table
  const edit = $('#name') === document.activeElement
  const startPos = edit ? $('#name').selectionStart : 0
  const rows = players
    .map((p, s) => {
      const l = links[s]
      const pending = l && !l.joined
      if (!me && !s) return ''
      const right = me
        ? ''
        : pending
          ? btn('cancel' + s, icon('close'), 'round', 'Einladung zurückziehen')
          : p && !p.ai
            ? btn('cancel' + s, icon('close'), 'round', 'Gast entfernen')
            : btn('toggle' + s, p ? 'Ohne KI' : '+ KI', 'small') +
              btn('invite' + s, icon('plus') + 'Einladen', 'small')
      const who = p ? escape(p.name) + (p.ai ? ' · KI' : s === me ? ' · Du' : '') : 'Platz ' + (s + 1)
      return `<div class="place"><div class="seat">${person(pending ? null : p, s)}<strong>${pending ? 'Platz ' + (s + 1) : who}</strong>${right}</div>
    ${pending ? `<div class="invitation"><span>${escape(l.status)}</span>${l.ready ? `<div><input aria-label="Einladung Platz ${s + 1}" id="link${s}" readonly value="${escape(l.code)}">${btn('copy' + s, icon('copy') + ' Kopieren', 'small')}</div>` : ''}</div>` : ''}</div>`
    })
    .join('')
  const open = Object.values(links).some((l) => !l.joined)
  const ready = players.filter(Boolean).length > 1 && !open
  const info = open
    ? 'Auf Gäste warten oder offene Einladungen mit × schließen.'
    : !ready
      ? 'Lade jemanden ein oder aktiviere mindestens eine KI.'
      : ''
  const setup = `${nameBox(human, 'Spieler 1')}<div class="switch" aria-label="Spielart" role="group"><button data-act="classic" aria-pressed="${!limit}">Klassisch<small>Alle Karten</small></button><button data-act="short" aria-pressed="${!!limit}">Kurzspiel<small>12 Stiche</small></button></div>`
  render(
    `<section class="panel lobby"><h1>${me ? 'Am Spieltisch' : 'Spiel erstellen'}</h1>
    <p>${me ? (limit ? 'Kurzspiel · 12 Stiche' : 'Klassisch · Alle Karten') : 'Schicke jedem Gast eine eigene Einladung. Für die übrigen Plätze kannst du die KI ein- oder ausschalten.'}</p>
    ${me ? '' : setup}<div class="places">${rows}</div>
    ${me ? '<p role="status">Verbunden. Der Gastgeber startet das Spiel.</p>' : `<button data-act="start" class="primary" ${ready ? '' : 'disabled'}>Spiel starten ${icon('arrow')}</button>${info ? '<p>' + info + '</p>' : ''}`}
    ${returnButton()}</section>`,
    !keep,
  )
  if (edit && $('#name')) {
    $('#name').focus()
    $('#name').setSelectionRange(startPos, startPos)
  }
}
function join(code = '') {
  reset()
  mode = 'join'
  joinCode = code
  render(`<section class="panel join"><h1>Spiel beitreten</h1>
    <p>${code ? 'Bestätige die Einladung mit deinem Spielnamen.' : 'Füge die Einladung ein, die du vom Gastgeber bekommen hast.'}</p>
    ${nameBox(human, 'Dein Spitzname')}
    <label>Einladungslink oder Code<input id="code" autocomplete="off" value="${escape(code)}" spellcheck="false" placeholder="Link oder Code einfügen"></label>
    <p class="fine">Beim Beitritt wird eine Direktverbindung zum Gastgeber aufgebaut. Dein Spielname ist am Tisch sichtbar.</p>
    ${primary('connect', 'Beitreten')}<p role="status" id="joining"></p>${returnButton()}</section>`)
}
function enter() {
  const code = $('#code').value
  const slot = parseCode(code)
  if (!slot) {
    $('#joining').textContent = 'Prüfe den Link oder Code. Eine vollständige Einladung wird benötigt.'
    return
  }
  me = slot.seat
  joinCode = code
  human = cleanName($('#name').value)
  $('[data-act=connect]').disabled = true
  $('#name').disabled = $('#code').disabled = true
  $('#joining').textContent = 'Verbindung wird aufgebaut …'
  const lost = (message) => {
    const running = mode === 'game'
    drop(0)
    if (running && table.game.winners.length) {
      notify('Gastgeber hat den Tisch geschlossen.')
      return
    }
    join(joinCode)
    $('#joining').textContent = running
      ? 'Der Gastgeber ist nicht mehr verbunden. Für eine neue Partie brauchst du eine neue Einladung.'
      : message
  }
  const link = (links[0] = connect(code, false, {
    ready: () => {},
    status: (msg) => {
      if ($('#joining')) $('#joining').textContent = msg
    },
    down: lost,
    open: () => link.send({ name: human || 'Spieler ' + (me + 1) }),
    receive: (m) => {
      if (!validTable(m) || !m.players[me] || m.players[me].ai || (table && table.rev >= m.rev)) return
      clearTimeout(link.wait)
      link.joined = true
      table = m
      mode = m.game ? 'game' : 'lobby'
      if (m.game) board()
      else lobby()
    },
  }))
  link.wait = setTimeout(
    () => lost('Der Platz ist nicht erreichbar. Bitte den Gastgeber um eine neue Einladung.'),
    30000,
  )
}

function invite(s) {
  const code = inviteCode(s)
  const lost = (message) => {
    const seated = links[s]?.joined
    drop(s)
    if (seated) table.players[s] = bot(s)
    notify(seated ? 'Platz ' + (s + 1) + ' übernimmt jetzt die KI.' : message)
    sync()
  }
  const link = (links[s] = connect(code, true, {
    status: (message) => {
      if (!link.joined) {
        link.status = message
        lobby(true)
      }
    },
    ready: () => {
      link.ready = true
      link.status = 'Einladung nur für diesen Platz'
      lobby(true)
    },
    down: lost,
    open: () => {
      link.wait = setTimeout(() => lost('Name fehlt. Bitte neu einladen.'), 10000)
    },
    receive: (m) => {
      if (!link.joined) {
        const name = cleanName(m.name)
        if (!name || game) return
        clearTimeout(link.wait)
        link.joined = true
        table.players[s] = { name, ai: false }
        sync()
      } else if (game && m.rev === rev && pick(game, s, m.col)) sync()
    },
  }))
  Object.assign(link, { code, status: 'Einladung wird erstellt …' })
  lobby(true)
}

function start() {
  const seats = table.players.flatMap((p, s) => (p ? [s] : []))
  if (seats.length < 2 || Object.values(links).some((l) => !l.joined)) return
  game = deal(seats, table.limit)
  mode = 'game'
  sync()
}
function sync() {
  table.rev = ++rev
  table.game = game ? view(game, 0) : null
  table.auto = auto
  for (const [s, l] of Object.entries(links))
    if (l.joined) l.send({ ...table, game: game ? view(game, +s) : null })
  if (game) {
    board()
    schedule()
  } else lobby(true)
}
function schedule() {
  clearTimeout(timer)
  if (!game || game.winners.length) return
  if (game.reveal) {
    if (auto) {
      const duration = Object.keys(links).length ? 5100 : 2800
      const bar = $('.clock')
      if (bar && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], {
          duration,
          fill: 'forwards',
        })
      timer = setTimeout(() => {
        advance(game)
        sync()
      }, duration)
    }
  } else if (table.players[game.lead].ai) {
    timer = setTimeout(() => {
      pick(game, game.lead, choice(game.hands[game.lead][0]))
      sync()
    }, 1150)
  }
}

function board() {
  const { game: g, players, limit } = table
  const { lead, counts, round, reveal: r, winners } = g
  const end = winners.length > 0,
    turn = !r && me === lead
  const own = r ? r.played[me] : g.own
  const who = (s) => (s === me ? 'Du' : escape(players[s]?.name || 'Gast'))
  const wins = (s) => (s === me ? 'Du gewinnst' : who(s) + ' gewinnt')
  const title = end
    ? winners.length > 1
      ? 'Geteilter Sieg!'
      : wins(winners[0]) + '!'
    : r
      ? r.winner === null
        ? 'Gleichstand!'
        : wins(r.winner) + ' den Stich!'
      : turn
        ? 'Du bist dran!'
        : who(lead) + ' wählt …'
  const subtitle = end
    ? winners.map(who).join(' & ') + ' · ' + counts[winners[0]] + ' Karten'
    : r
      ? categories[r.col] +
        ' · ' +
        r.count +
        ' Karten' +
        (r.draw ? ' · Losentscheid' : '') +
        '<br><strong>' +
        (r.next.length
          ? 'Stechen in derselben Kategorie'
          : me === lead
            ? 'Als Nächstes wählst du.'
            : 'Als Nächstes wählt ' + who(lead) + '.') +
        '</strong>'
      : turn
        ? 'Wähle einen Wert. „?“ zeigt die Rechnung.'
        : own === null
          ? 'Dein Stapel ist leer. Du schaust zu.'
          : 'Gleich werden die Karten aufgedeckt.'
  const rows = players
    .map((p, s) => {
      if (!p) return ''
      const id = r?.played[s],
        show = id != null
      const active = end ? winners.includes(s) : r ? r.winner === s || r.next.includes(s) : s === lead
      const value = show ? display(cards[id].stats[r.col], r.col) : ''
      return `<div class="score ${active ? 'active' : ''}" data-seat="${s}">
      ${show ? art(id) : person(p, s)}
      <div class="player"><strong>${who(s)}${p.ai ? ' · KI' : ''}</strong>
      <small>${show ? cards[id].name : counts[s] === 0 ? 'Ausgeschieden' : active ? 'Am Zug' : r ? 'Wartet' : 'Verdeckt'}</small></div>
      ${show ? btn('result' + s, '<b>' + value + '</b>' + icon('rules'), 'value-help', value + ' von ' + cards[id].name + ' erklären') : ''}
      <span class="count" aria-label="${counts[s]} Karten">${icon('deck')} ${counts[s]}</span></div>`
    })
    .join('')
  const result = end
    ? `<div class="finish">${me ? '<p>Der Gastgeber kann eine Revanche starten.</p>' : primary('again', 'Revanche')}${btn('home', 'Zur Startseite', 'small')}</div>`
    : !r
      ? ''
      : me
        ? `<p class="waiting">${table.auto ? 'Gleich geht es weiter …' : 'Der Gastgeber hat pausiert.'}</p>`
        : `<div class="next">${btn('auto', auto ? 'Pause' : 'Automatisch', 'small')}${primary('next', r.next.length ? 'Stechen' : 'Weiter')}${auto ? '<i class="clock"></i>' : ''}</div>`
  const info = `<div class="info"><div class="kicker">${end ? 'Endstand' : 'Stich ' + round + (limit ? ' / 12' : ' · Klassisch')}</div>
    <h1 aria-live="polite">${title}</h1><p>${subtitle}</p></div>`
  const yourCard =
    own !== null
      ? card(own, { play: turn, mark: r?.col })
      : `<div class="empty">${icon('deck')}${counts[me] ? 'Du setzt beim Stechen aus.' : 'Dein Stapel ist leer.'}</div>`
  render(`<section class="board ${r ? 'show' : ''}">${info}
    <div class="hand">${yourCard}</div>
    <div class="results"><div class="scores">${rows}</div>${result}
    ${!end ? btn('home', 'Tisch verlassen', 'quick exit') : ''}</div></section>`)
  if (r && document.hasFocus()) clickSound()
}
function submit(col) {
  if (table.game.reveal || table.game.lead !== me) return
  if (me) {
    for (const b of main.querySelectorAll('.stat')) b.disabled = true
    links[0].send({ rev: table.rev, col })
  } else if (pick(game, 0, col)) sync()
}
for (const d of [modal, explanation]) {
  d.addEventListener('close', () => {
    d.classList.remove('wide')
    if (!modal.open && !explanation.open && !me && game && !Object.keys(links).length) schedule()
  })
  d.addEventListener('click', (e) => {
    if (e.target !== d) return
    const b = d.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close()
  })
}
document.addEventListener('input', (e) => {
  if (e.target.id !== 'name') return
  human = e.target.value
  if (mode === 'lobby') table.players[0].name = cleanName(human) || 'Spieler 1'
})
document.addEventListener('change', (e) => {
  if (mode === 'lobby' && !me && e.target.id === 'name') {
    human = cleanName(human)
    table.players[0].name = human || 'Spieler 1'
    table.rev = ++rev
    for (const l of Object.values(links)) if (l.joined) l.send(table)
  }
})
document.addEventListener('keydown', (e) => {
  if (explanation.open) return
  if (modal.open) {
    if ($('.inspect') && ['ArrowRight', 'ArrowLeft'].includes(e.key))
      $('.pager ' + (e.key === 'ArrowRight' ? 'button:last-child' : 'button:first-child')).click()
    return
  }
  if (mode === 'join' && e.key === 'Enter' && e.target.tagName === 'INPUT') $('[data-act=connect]').click()
})
document.addEventListener('click', async (e) => {
  const el = e.target.closest('button[data-act]')
  if (!el || el.disabled) return
  const [_, act, num] = el.dataset.act.match(/^([a-z]+)(\d*)$/),
    s = Number(num)
  if (act !== 'audio') clickSound()
  switch (act) {
    case 'home':
      askLeave()
      break
    case 'leave':
      home()
      break
    case 'close':
      el.closest('dialog').close()
      break
    case 'explain':
      explain(Number(el.closest('.card').dataset.id), s, el.closest('.hand') && table.game.reveal)
      break
    case 'result': {
      const r = table.game.reveal
      explain(r.played[s], r.col, r)
      break
    }
    case 'rules':
      rules()
      break
    case 'deck':
      gallery()
      break
    case 'see':
      detail(s)
      break
    case 'audio':
      sound = !sound
      soundIcon()
      clickSound()
      break
    case 'create':
      create()
      break
    case 'quick':
      create(true)
      break
    case 'join':
      join()
      break
    case 'connect':
      enter()
      break
    case 'invite':
      invite(s)
      break
    case 'copy': {
      const input = $('#link' + s)
      try {
        await navigator.clipboard.writeText(input.value)
        notify('Einladung kopiert.')
      } catch {
        input.select()
        notify('Markierte Einladung bitte kopieren.')
      }
      break
    }
    case 'cancel':
      if (links[s].joined) table.players[s] = bot(s)
      drop(s)
      sync()
      break
    case 'toggle':
      table.players[s] = table.players[s] ? null : bot(s)
      sync()
      break
    case 'short':
    case 'classic':
      table.limit = act === 'short' ? 12 : 0
      sync()
      break
    case 'start':
    case 'again':
      start()
      break
    case 'pick':
      submit(s)
      break
    case 'next':
      advance(game)
      sync()
      break
    case 'auto':
      auto = !auto
      sync()
      $('[data-act=auto]').focus({ preventScroll: true })
      break
  }
  if ((modal.open || explanation.open) && !me && game && !Object.keys(links).length) clearTimeout(timer)
})
const code = location.hash.slice(1)
if (parseCode(code)) {
  try {
    history.replaceState(null, '', location.href.split('#')[0])
  } catch {}
  join(code)
} else home()
