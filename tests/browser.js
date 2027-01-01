import { chromium, firefox, webkit } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const file = readFileSync('index.html'),
  issues = new Set()
const server = createServer((req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.end(file)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const local = pathToFileURL(process.cwd() + '/index.html').href
const urls = process.env.URL_GAME
  ? [process.env.URL_GAME]
  : [local, 'http://127.0.0.1:' + server.address().port + '/']
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch()
    try {
      for (const url of urls) {
        const mobile = url !== local
        const page = await browser.newPage({
          viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 850 },
          hasTouch: mobile,
          reducedMotion: 'reduce',
        })
        page.setDefaultTimeout(7500)
        const button = (id) => page.locator('[data-act="' + id + '"]:visible').last()
        const press = (id) => (mobile ? button(id).tap() : button(id).click())
        const snapshot = async (step) => {
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
          assert(overflow <= 1, step + ' läuft seitlich über, ' + overflow + ' px')
          if (engine !== chromium) return
          const a11y = await page.evaluate(async () =>
            (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(
              (v) => v.id + ' ' + v.nodes[0].target + ' ' + v.nodes[0].failureSummary,
            ),
          )
          a11y.forEach((error) => issues.add(step + ' ' + error))
        }
        page.on('pageerror', (err) => issues.add(err.message))
        page.on('websocket', () => issues.add('Vermittlung im Solospiel'))
        await page.goto(url)
        await button('quick').waitFor()
        if (engine === chromium) await page.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'))
        await snapshot('Start')
        await press('audio')
        await press('rules')
        assert.equal(await page.locator('#modal details').count(), 6)
        await page.locator('summary').filter({ hasText: 'Transparenz' }).click()
        assert.match(await page.innerText('details[open]'), /83 Punkte schlagen 44/)
        await snapshot('Regeln')
        await page.keyboard.press('Escape')
        await press('deck')
        assert.equal(await page.locator('.gallery button').count(), 36)
        await snapshot('Deck')
        for (const [id, formula] of [
          [14, '(6 + 3 + 6) ÷ 18 × 100 ≈ 83'],
          [20, '(6 + 0,5 + 3) ÷ 18 × 100 ≈ 53'],
          [19, 'Nur der Endwert ist bekannt'],
        ]) {
          await press('see' + id)
          await press('explain3')
          assert((await page.innerText('#explanation')).includes(formula))
          if (id === 20) assert.match(await page.innerText('#explanation'), /\(0 \+ 0 \+ 1 \+ 0\) ÷ 2 = 0,5/)
          await press('close')
          await press('deck')
        }
        await press('see34')
        assert.equal(await page.locator('#modal .face b').textContent(), 'Grok 5')
        await press('explain1')
        const help = page.locator('#explanation')
        assert.match(await help.innerText(), /108,358.*111,164.*114,67.*3 × 128,377.*120 tok\/s/s)
        await help.locator('summary').click()
        assert.match(await help.innerText(), /us-central1/)
        assert.match(await help.innerText(), /Fünf Tage/)
        await snapshot('Messumgebung')
        await press('close')
        await press('explain0')
        await help.locator('summary').click()
        assert.match(await help.innerText(), /FrontierPhysics/)
        assert.match(await help.innerText(), /60 Punkte/)
        await snapshot('Testgewichte')
        await press('close')
        await press('explain2')
        await help.locator('summary').filter({ hasText: 'Anteil' }).click()
        assert.match(await help.innerText(), /2,508683/)
        await help.locator('summary').filter({ hasText: 'Tarife' }).click()
        assert.match(await help.innerText(), /5,673247/)
        assert.match(await help.innerText(), /6,97 \$/)
        await snapshot('Kosten')
        await press('close')
        await press('explain3')
        assert.match(await page.innerText('#explanation'), /keine Angabe/)
        await page.locator('#explanation summary').click()
        assert.match(await page.innerText('#explanation'), /Trainingscode/)
        await page.keyboard.press('ArrowRight')
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('#modal .face b').textContent(), 'Grok 5')
        await page.keyboard.press('ArrowRight')
        assert.equal(await page.locator('#modal .face b').textContent(), 'GPT-6.3 Astra')
        await snapshot('Karte')
        await press('close')
        await press('join')
        await page.fill('#code', 'ungültig')
        await press('connect')
        assert.match(await page.innerText('#joining'), /Prüfe/)
        await snapshot('Beitreten')
        await press('home')
        await press('create')
        await page.fill('#name', 'Test 1')
        for (const n of [1, 2, 3]) await press('toggle' + n)
        assert(await button('start').isDisabled())
        await press('toggle2')
        await snapshot('Tisch')
        await press('start')
        assert.equal(await page.locator('.score').count(), 2)
        assert.equal(await page.locator('button.stat').count(), 6)
        await snapshot('Klassisch')
        await press('home')
        await press('leave')
        await press('quick')
        await snapshot('Kurzspiel')
        const original = await page.innerText('.hand')
        for (let i = 0; i < 6; i++) {
          const row = page.locator('.hand .stat').nth(i)
          const value = await row.locator('b').textContent()
          await press('explain' + i)
          assert((await row.innerText()).includes(await page.innerText('#categoryTitle')))
          assert.equal(await page.innerText('#explanation .reading b'), value)
          assert.equal(await page.locator('#explanation .missing').count(), value === 'k. A.' ? 1 : 0)
          if (value !== 'k. A.')
            assert.match(await page.innerText('#explanation'), /So entsteht der Wert|Bisheriger Kartenwert/)
          if (i === 3) await snapshot('Transparenz')
          await press('close')
          assert.equal(await page.innerText('.hand'), original)
          assert.equal(await page.locator('button.stat').count(), 6)
        }
        if (mobile) await press('pick1')
        else {
          await button('pick1').focus()
          await page.keyboard.press('Enter')
        }
        await press('auto')
        assert.equal(await page.locator('.score b').count(), 4)
        await press('explain1')
        assert.match(await page.innerText('#explanation'), /Textbaustein/)
        assert.match(await page.innerText('#explanation'), /In diesem Stich/)
        await press('close')
        await press('result2')
        const values = await page.locator('.score b').allTextContents()
        assert.equal(await page.innerText('#explanation .reading b'), values[2])
        assert.deepEqual(
          (await page.innerText('#explanation .example b')).match(/\d+ tok\/s/g),
          values.sort((a, b) => parseInt(b) - parseInt(a)),
        )
        await press('close')
        await snapshot('Vergleich')
        await press('next')
        await page.close()
        console.log(engine.name(), browser.version(), url === local ? 'Datei' : 'Website', 'OK')
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  server.close()
}
assert.deepEqual([...issues], [])
