import { chromium } from 'playwright'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { serve } from '../tools/server.mjs'
const course = JSON.parse(readFileSync('../content/course.json', 'utf8'))
const server = serve(resolve('../dist/pages'))
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({
  executablePath:
    process.env.ALGEBRA_BROWSER ||
    [chromium.executablePath(), 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync),
  args: ['--disable-webgl'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1152, height: 748 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  for (const file of [
    'content/course.json',
    '../Resources/notes.pdf',
    'assets/sample.map',
    'local/test',
    'work/jobs',
    '%2e%2e%2ftest',
  ]) {
    assert.equal((await page.request.get(url + file)).status(), 404)
  }
  await page.goto(url)
  await page.waitForSelector('.scene svg')
  const go = async (hash, selector) => {
    await page.goto(url + '#' + hash)
    await page.waitForSelector(selector)
  }
  const hits = []
  await go('lesson/t1-cyclic-def', '.continuous')
  await page.click('.mode button:first-child')
  const rawDollarCodes = []
  async function visit(scope) {
    const codeHits = await page.evaluate((selector) => {
      const bad = []
      for (const code of document.querySelectorAll(selector + ' code')) {
        if (/\$[^$]*\$/.test(code.textContent ?? '')) bad.push(code.textContent)
      }
      return bad
    }, scope)
    rawDollarCodes.push(...codeHits)
    const entries = await page.evaluate(async (selector) => {
      const entries = []
      const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
      for (const item of document.querySelectorAll(selector + ' button.reminder')) {
        if (!item.getClientRects().length) continue
        item.scrollIntoView({ block: 'center' })
        item.click()
        await wait()
        const d = document.querySelector('dialog[open]')
        if (!d?.querySelector('.tip-body')?.innerText)
          throw Error('Missing definition: ' + item.dataset.reminder)
        const link = d.querySelector('[data-jump]')?.getAttribute('href')
        entries.push([item.dataset.reminder, link])
        d.querySelector('.close').click()
        await wait()
      }
      return entries
    }, scope)
    for (const [id, link] of entries) {
      const g = course.glossary.find((x) => x.id === id)
      assert.ok(g)
      assert.equal(link, g.sourceBlockId ? '#lesson/' + g.sourceBlockId : undefined)
      hits.push(id)
    }
  }
  for (const t of course.topics) {
    for (const root of t.blocks.filter((b) => !b.forBlockId)) {
      await go('lesson/' + root.id, '#' + root.id)
      await visit('.lesson-text')
      const tabs = await page.locator('.tools button').all()
      for (const tab of tabs) {
        await tab.click()
        const content = page.locator('.panel-content:visible')
        await content.waitFor()
        const more = content.locator(':scope > details > summary')
        if (await more.count()) await more.click()
        if (
          (await content.locator('.figure').count()) &&
          ['t5-coset-op-trap', 't3-zn-zm-thm'].includes(root.id)
        ) {
          await page.waitForSelector('.scene p')
          assert.ok(await page.locator('.figure .result').isVisible())
        }
        await visit('.panel-content:not([hidden])')
        await page.click('.panel [aria-label="بستن پنل"]')
      }
    }
  }
  await go('exercise/ex-f06-01', '.exercise.continuous')
  await page.click('.mode button:first-child')
  for (const e of course.exercises) {
    await go('exercise/' + e.id, '.reveal')
    for (let s = 0; s < 3; s++) await page.click('.reveal')
    await visit('.exercise')
  }
  console.log('Verified rendered links:', hits.length)
  assert.equal(hits.length, 157)
  assert.deepEqual(rawDollarCodes, [], 'raw $...$ found inside rendered <code> tags')
  await go('lesson/t1-countability-generators', '#t1-countability-generators')
  await page.setViewportSize({ width: 683, height: 420 })
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2'
  })
  await page.click('.figure-action')
  await page.waitForSelector('.clock')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.figure-action:focus').count(), 1)
  await page.evaluate(() => document.documentElement.style.removeProperty('zoom'))
  for (const width of [1366, 390, 320]) {
    await page.setViewportSize({ width, height: 840 })
    await page.click('.mode button:last-child')
    await page.waitForSelector('.continuous')
    const ids = course.topics.flatMap((t) => t.blocks.filter((b) => !b.forBlockId).map((b) => b.id))
    assert.deepEqual(
      await page.locator('[data-lesson]').evaluateAll((items) => items.map((x) => x.dataset.lesson)),
      ids,
    )
    assert.equal(await page.locator('.continuous .plate').count(), 5)
    assert.equal(await page.locator('.continuous .figure-action').count(), 6)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const section = '[data-lesson="t4-lagrange-thm"]'
    const visible = async () => page.locator(section).evaluate((n) => n.getBoundingClientRect().top)
    await page.locator(section).evaluate((n) => n.scrollIntoView())
    await page.waitForURL('**/#lesson/t4-lagrange-thm')
    assert.match(await page.locator('.outline').innerText(), /لاگرانژ/)
    await page.click(section + ' .figure-action')
    await page.waitForSelector('.plane')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(180)
    assert.ok(
      Math.abs((await visible()) - (width < 720 ? 62 : 74)) < 5,
      'panel position ' + width + ' ' + (await visible()),
    )
    await page.click(section + ' .mark')
    const pressed = await page.getAttribute(section + ' .mark', 'aria-pressed')
    await page.locator(section + ' .mark').evaluate((n) => n.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(240)
    const y = await page.evaluate(() => scrollY)
    if (width === 1366) await page.screenshot({ path: '.test-output/continuous.png' })
    await page.reload()
    await page.waitForSelector('.continuous')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(220)
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - y) < 5, 'restore after reload ' + width)
    assert.equal(await page.getAttribute(section + ' .mark', 'aria-pressed'), pressed)
    await page.locator(section).evaluate((n) => n.scrollIntoView())
    await page.waitForTimeout(220)
    await page.click('.mode button:first-child')
    assert.equal(await page.locator('[data-lesson]').count(), 1)
    await page.waitForSelector(section)
    assert.ok(await page.evaluate(() => scrollY < 5), 'single lesson starts in view')
  }
  console.log('Continuous mode: 19 sections, chapter tracking, panel return, persistence, single mode')
  await go('exercise/ex-f06-03', '.exercise')
  await page.click('.mode button:last-child')
  await page.waitForSelector('.exercise.continuous')
  assert.deepEqual(
    await page.locator('[data-exercise]').evaluateAll((list) => list.map((n) => n.id)),
    course.exercises.map((e) => e.id),
  )
  // The earlier lesson reloads start a fresh document. Expand every exercise in this one.
  for (let stage = 0; stage < 3; stage++) {
    await page.locator('.trail .reveal').evaluateAll((buttons) => buttons.forEach((button) => button.click()))
    await page.waitForTimeout(100)
  }
  assert.equal(await page.locator('.hint').count(), 40)
  assert.equal(await page.locator('.solution').count(), 20)
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 840 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.locator('#ex-f08-07').evaluate((n) => n.scrollIntoView())
    await page.waitForURL('**/#exercise/ex-f08-07')
    assert.match(await page.locator('.outline').innerText(), /ضرب مستقیم/)
    await page.click('.mode button:first-child')
    await page.waitForSelector('#ex-f08-07 .solution')
    assert.equal(await page.locator('[data-exercise]').count(), 1)
    await page.click('.mode button:last-child')
    await page.waitForSelector('.exercise.continuous')
    assert.equal(await page.locator('.solution').count(), 20)
  }
  console.log('20 exercises: independent open answers, switching modes and tracking across topics')
  assert.deepEqual(errors, [])
  console.log('Passed: no WebGL, restricted static files, zoom, focus')
} finally {
  await browser.close()
  server.closeAllConnections()
  server.close()
}
