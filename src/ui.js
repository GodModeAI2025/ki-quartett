import { categories, cards, display } from './cards.js'

const paths = {
  deck: 'M7 6l-4 1a2 2 0 0 0-1 2l3 11a2 2 0 0 0 2 1l4-1 M12 2l9 2a2 2 0 0 1 1 2l-3 14a2 2 0 0 1-2 1l-9-2a2 2 0 0 1-1-2l3-14a2 2 0 0 1 2-1zM15 8l-3 3 2 4 3-3z',
  rules: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.2',
  mute: 'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
  sound: 'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12',
  close: 'M5 5l14 14m0-14L5 19',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  join: 'M11 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-8M2 12h13m-5-5 5 5-5 5',
  bot: 'M12 3v4M10 3h4M2 11v5m20-5v5M7 7h10q3 0 3 4v5q0 4-4 4H8q-4 0-4-4v-5q0-4 3-4zM9 12v3m6-3v3',
  people: 'M9 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8ZM2 21q0-6 7-6t7 6M16 5q6 3 0 6m2 4q4 1 4 6',
  chart: 'M3 20h18M5 16v-6m7 6V3m7 13V7',
  copy: 'M8 8h13v13H8zM15 5V3H3v12h2',
  trophy: 'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10',
  ok: 'M4 13l5 5L20 6',
  0: 'M8 2q-4 0-4 5-4 4 0 8 0 7 6 6l2-2 2 2q6 1 6-6 4-4 0-8 0-5-4-5l-4 2zM12 4v15M4 7l3 2m10 0 3-2M5 17l3-3m8 0 3 3',
  1: 'M14 2 4 14h7l-1 8 10-13h-7z',
  2: 'M3 4h9l10 10-8 8L3 11zM8 8v.5',
  3: 'M1 12Q12-4 23 12 12 28 1 12zm8 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  4: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  5: 'M3 5h18v13H9l-6 4zM7 10h10M7 13h6',
}
export const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="${paths[k]}"/></svg>`
export const $ = (s) => document.querySelector(s)
export const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
export const btn = (act, text, style = '', label = '') =>
  `<button data-act="${act}" class="${style}" ${label ? 'aria-label="' + label + '"' : ''}>${text}</button>`

export function art(id) {
  id = { 0: 32, 32: 0, 4: 35, 35: 4 }[id] ?? id
  const pos = id >> 2
  return `<div class="art"><div class="crew${(id % 4) + 1}" style="background-position:${(pos % 3) * 50}% ${Math.floor(pos / 3) * 50}%"></div></div>`
}
export function card(id, play = false, mark = -1) {
  const { maker, name, code, stats } = cards[id]
  const tag = play ? 'button' : 'div'
  return `<article class="card">
    <div class="face"><span>${code}</span><div><small>${maker}</small><b>${name}</b></div></div>
    ${art(id)}
    <div class="stats">${categories.map((name, i) => `<${tag} class="stat ${i === mark ? 'hit' : ''}" ${play ? 'data-act="pick' + i + '"' : ''}>${icon(i)}${name}<b>${display(stats[i], i)}</b>${play ? icon('arrow') : ''}</${tag}>`).join('')}</div>
  </article>`
}

export function landing() {
  $('#main').replaceChildren($('#home').content.cloneNode(true))
  $('.fanned').innerHTML = [32, 8, 35].map((i) => card(i)).join('')
  $('[data-act=create]').innerHTML = icon('plus') + 'Spiel erstellen' + icon('arrow')
  $('[data-act=join]').innerHTML = icon('join') + 'Spiel beitreten'
  $('[data-act=quick]').innerHTML = icon('bot') + 'Sofort gegen KI spielen'
  $('footer').innerHTML = [
    ['people', '1–4 Spieler'],
    ['deck', '36 Karten'],
    ['chart', '6 Kategorien'],
  ]
    .map(([i, v]) => `<span>${icon(i)}${v}</span>`)
    .join('')
}
export function dialog(title, content) {
  const d = $('#modal')
  d.innerHTML = `<div class="dialoghead"><h2 id="modalTitle">${title}</h2>${btn('close', icon('close'), 'round', 'Schließen')}</div>${content}`
  if (!d.open) d.showModal()
  else d.querySelector('button').focus()
}
export function gallery() {
  dialog(
    'Kartendeck',
    `<p>36 Modelle · 9 Quartette · 6 Kategorien</p><div class="gallery">${cards.map((c, i) => btn('see' + i, art(i) + '<b>' + c.code + ' · ' + c.name + '</b>')).join('')}</div>`,
  )
  $('#modal').classList.add('wide')
}
export function detail(id) {
  const d = $('#modal')
  d.classList.remove('wide')
  dialog(
    'Karte ' + (id + 1) + ' / 36',
    `<div class="inspect">${card(id)}</div><div class="pager">${btn('see' + ((id + 35) % 36), icon('back'), 'round', 'Vorherige Karte')}${btn('deck', 'Alle Karten', 'small')}${btn('see' + ((id + 1) % 36), icon('arrow'), 'round', 'Nächste Karte')}</div>`,
  )
  d.scrollTop = 0
}
export function rules() {
  dialog(
    'Spielregeln',
    `<ol>
  <li><b>Tisch eröffnen.</b> Spiele direkt gegen drei KIs oder erstelle eine Partie. Schicke jedem Gast einen eigenen Einladungslink. Freie Plätze kannst du mit KI besetzen.</li>
  <li><b>Trumpf wählen.</b> Alle bekommen gleich viele Karten. Der Gastgeber beginnt. Bist du am Zug, tippe auf einen der sechs Werte deiner obersten Karte.</li>
  <li><b>Vergleichen.</b> Alle decken gleichzeitig auf. Der höchste Wert gewinnt, auch beim Preis. Beim Datum gewinnt der neueste Monat. „Unbegrenzt“ schlägt jede Zahl, „k. A.“ verliert gegen jeden bekannten Wert.</li>
  <li><b>Gleichstand?</b> Nur die Führenden legen in derselben Kategorie nach. Wer keine Karte mehr hat, kann nicht nachlegen. Kann niemand nachlegen, entscheidet das Los unter den Führenden.</li>
  <li><b>Karten gewinnen.</b> Wer den Stich gewinnt, bekommt alle aufgedeckten Karten gemischt unter den eigenen Stapel und wählt als Nächstes.</li>
  <li><b>Spielende.</b> Klassisch gewinnt, wer alle 36 Karten hat. Im Kurzspiel gewinnt nach zwölf Stichen der größte Stapel. Gleichstand bedeutet einen geteilten Sieg.</li></ol>
  <p>Die Werte sind feste Spielwerte. „tok/s“ steht für ausgegebene Tokens pro Sekunde. Preise und Wochenkontingente können je nach Angebot abweichen.</p>`,
  )
}
