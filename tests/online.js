import { chromium } from 'playwright'
import local from './vermittlung.cjs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const url = process.env.URL_GAME || pathToFileURL(process.cwd() + '/index.html').href
const live = process.env.LIVE === '1'
const browsers = []
const p = [],
  errors = [],
  broker = local()
const button = (page, id) => page.locator('[data-act="' + id + '"]')
const act = (page, id) => button(page, id).last().click({ timeout: 5000 })
const wait = (page, selector) => page.locator(selector).first().waitFor({ timeout: 15000 })
try {
  for (let i = 0; i < 4; i++) {
    const browser = await chromium.launch()
    browsers.push(browser)
    const page = await browser.newPage({ viewport: { width: p.length % 2 ? 375 : 1200, height: 840 } })
    p.push(page)
    page.on('pageerror', (e) => errors.push(e.message))
    if (!live) await broker(page)
    page.setDefaultTimeout(15000)
  }
  const host = p[0]
  await host.goto(url)
  await act(host, 'create')
  await host.fill('#name', 'Anna')
  await act(host, 'short')
  const codes = []
  for (let i = 1; i < 4; i++) {
    await act(host, 'invite' + i)
    await wait(host, '#link' + i)
    codes[i] = await host.inputValue('#link' + i)
    if (codes[i].includes('#') && i !== 2) await p[i].goto(codes[i])
    else {
      await p[i].goto(url)
      await act(p[i], 'join')
      await p[i].fill('#code', codes[i])
    }
    await p[i].fill('#name', ['', 'Ben', 'Caro', 'Dani'][i])
    await act(p[i], 'connect')
    await wait(p[i], '.lobby')
    await host.locator('#link' + i).waitFor({ state: 'detached' })
    console.log('Platz', i + 1, 'verbunden')
  }
  assert.equal(new Set(codes.slice(1)).size, 3)
  await act(host, 'start')
  await wait(p[1], '.hand')
  await act(p[1], 'explain3')
  await act(host, 'explain3')
  assert.equal(await p[2].locator('dialog[open]').count(), 0)
  await Promise.all([p[1], host].map((page) => page.keyboard.press('Escape')))
  assert.equal(await host.locator('button.stat').count(), 6)
  let turns = 0
  let expected = 0
  for (;;) {
    await Promise.all(p.map((page) => wait(page, '.board:not(.show)')))
    const leads = await Promise.all(p.map((page) => page.locator('.score.active').getAttribute('data-seat')))
    assert.equal(new Set(leads).size, 1)
    const active = +leads[0]
    assert.equal(active, expected, 'Die Wahl geht reihum')
    const hands = await Promise.all(p.map((page) => page.locator('.face b').allTextContents()))
    assert.equal(new Set(hands.flat()).size, hands.flat().length)
    for (const [i, page] of p.entries())
      assert.equal(await page.locator('button.stat').count(), i === active ? 6 : 0)
    await act(p[active], 'pick' + (turns % 6))
    for (;;) {
      await Promise.all(p.map((page) => wait(page, '.show')))
      const scores = await Promise.all(
        p.map((page) =>
          page
            .locator('.score')
            .evaluateAll((rows) =>
              rows.map((r) => [
                r.className,
                r.querySelector('small').textContent,
                r.querySelector('b')?.textContent,
                r.querySelector('.count').textContent,
              ]),
            ),
        ),
      )
      assert(scores.every((x) => JSON.stringify(x) === JSON.stringify(scores[0])))
      if (++turns > 36) throw Error('Kein Spielende')
      if (await host.locator('.finish').count()) break
      if (turns === 1) await act(host, 'auto')
      const tie = (await button(host, 'next').textContent()) === 'Stechen'
      if (!tie) {
        expected = [1, 2, 3, 4].map((step) => (active + step) % 4).find((s) => Number(scores[0][s][3]) > 0)
        assert.match(await p[expected].innerText('.info'), /Als Nächstes wählst du/)
        await act(host, 'next')
        break
      }
      const previous = await Promise.all(p.map((page) => page.locator('.show').elementHandle()))
      await act(host, 'next')
      await Promise.all(previous.map((node) => node.waitForElementState('hidden')))
    }
    if (await host.locator('.finish').count()) break
  }
  console.log(
    'Gleiche Stiche und gleicher Endstand,',
    turns,
    'Vergleiche,',
    live ? 'PeerJS' : 'lokale Vermittlung',
  )
  await act(host, 'again')
  await Promise.all(p.map((page) => wait(page, '.board:not(.show)')))
  await act(p[3], 'home')
  await act(p[3], 'leave')
  await Promise.all(
    p.slice(0, 3).map((page) => page.locator('.score').filter({ hasText: 'Orbit · KI' }).waitFor()),
  )
  await act(host, 'home')
  await act(host, 'leave')
  await Promise.all(p.slice(1, 3).map((page) => wait(page, '.join')))
  assert.deepEqual(errors, [])
  console.log('Revanche, KI-Ersatz und Schließen OK')
} catch (err) {
  console.log(errors)
  for (const page of p)
    if (await page.locator('main').count())
      console.log((await page.locator('main').innerText()).slice(0, 380))
  throw err
} finally {
  await Promise.all(browsers.map((b) => b.close()))
}
