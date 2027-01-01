import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = process.argv[2] || 'vorschau'
const url = pathToFileURL(process.argv[3] || 'index.html').href
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  await page.addInitScript(() => {
    // Nach dem ersten verlorenen Stich bleiben alle vier bis Stich 9 im Spiel.
    let n = 1185044669
    Math.random = () => (n = (16807 * n) % 2147483647) / 2147483647
  })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  let i = 0
  const shot = async () => page.screenshot({ path: dir + '/' + String(i++).padStart(2, '0') + '.png' })
  const press = (act) =>
    page
      .locator('[data-act="' + act + '"]')
      .last()
      .click()
  await shot()
  await press('audio')
  await press('create')
  await press('short')
  await shot()
  await press('start')
  let count = 0
  const choices = []
  while (!(await page.locator('.finish').count())) {
    if (count < 5) await shot()
    if (await page.locator('button.stat').count()) {
      choices.push(await page.locator('.kicker').textContent())
      await press('pick' + (count % 6))
    }
    await page.waitForSelector('.show', { timeout: 5000 })
    if (!count) await press('auto')
    if (count < 5) await shot()
    if (await page.locator('.finish').count()) break
    await press('next')
    if (++count > 36) throw Error('Kein Ende')
  }
  assert.equal(i, 12)
  assert.deepEqual(choices.slice(0, 3), ['Stich 1 / 12', 'Stich 5 / 12', 'Stich 9 / 12'])
  assert.deepEqual(issues, [])
  console.log(await page.locator('.info').innerText())
  await press('again')
  assert.equal(await page.locator('button.stat').count(), 6)
} finally {
  await browser.close()
}
