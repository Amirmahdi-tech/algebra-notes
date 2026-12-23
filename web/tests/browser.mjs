import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { serve } from '../tools/server.mjs'
const out = '.test-output'
mkdirSync(out, { recursive: true })
const course = JSON.parse(readFileSync('../content/course.json', 'utf8'))
const browser = await chromium.launch({
  executablePath:
    process.env.ALGEBRA_BROWSER ||
    [chromium.executablePath(), 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync),
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function run(mode) {
  const full = mode === 'offline'
  const prefix = full ? '/' : '/test-algebra/'
  const server = serve(resolve('../dist', mode), prefix)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const site = 'http://127.0.0.1:' + server.address().port
  const base = site + prefix
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    const txt = m.text()
    if (m.type() === 'error') errors.push(txt)
    if (m.type() === 'warning' && /context.?lost|IndexSizeError/i.test(txt)) errors.push(txt)
  })
  const fonts = new Set()
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
    if (r.url().endsWith('.ttf')) fonts.add(r.url())
  })
  await page.route('**/*', (r) => {
    if (!r.request().url().startsWith(base)) {
      errors.push(r.request().url())
      return r.abort()
    }
    return r.continue()
  })
  const el = (q) => page.locator(q).first()
  const click = (q) => el(q).click()
  const seen = (q) => el(q).waitFor({ state: 'visible' })
  const text = (q) => el(q).innerText()
  const cap = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(220)
    await page.screenshot({ path: out + '/' + name + '.png' })
  }
  const open = async (hash, q) => {
    await page.goto(base + hash)
    await seen(q)
  }
  const size = async (w, h = 840) => {
    await page.setViewportSize({ width: w, height: h })
    await page.waitForTimeout(110)
  }
  const check = async () =>
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'overflow ' + page.url(),
    )
  const canvasStats = async (selector) => {
    const buf = await el(selector).screenshot()
    const b64 = buf.toString('base64')
    return page.evaluate(async (data) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + data
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const d = ctx.getImageData(0, 0, c.width, c.height).data
      let sum = 0,
        sumSq = 0,
        nonWhite = 0,
        count = 0
      for (let i = 0; i < d.length; i += 16) {
        const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
        sum += lum
        sumSq += lum * lum
        if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) nonWhite++
        count++
      }
      const mean = sum / count
      const variance = sumSq / count - mean * mean
      return { variance, nonWhiteRatio: nonWhite / count, mean }
    }, b64)
  }
  const checkModeLabel = async (label) => {
    const info = await page.evaluate(() => {
      const active = document.querySelector('.mode button[aria-pressed="true"] span')
      const inactive = document.querySelector('.mode button[aria-pressed="false"] span')
      const ar = active?.getBoundingClientRect()
      const ir = inactive?.getBoundingClientRect()
      return {
        activeText: active?.textContent?.trim() ?? '',
        activeVisible: Boolean(ar && ar.width > 0 && ar.height > 0),
        inactiveHidden: !ir || ir.width === 0 || ir.height === 0 || getComputedStyle(inactive).display === 'none',
      }
    })
    assert.ok(info.activeVisible, 'active mode label hidden ' + label + ' ' + info.activeText)
    assert.ok(info.inactiveHidden, 'inactive mode label visible ' + label)
  }
  try {
    await open('', '.hero')
    await seen('.scene canvas')
    await cap(mode)
    await click('.find')
    await seen('.drawer input:focus')
    await el('.drawer input').fill('يكريختي')
    await seen('.drawer a[href="#lesson/t2-iso-def"]')
    await el('.drawer input').fill('۶٫۱')
    await seen('.drawer a[href="#exercise/ex-f06-01"]')
    await el('.drawer input').fill('بدون نتیجه')
    await click('.drawer [role="status"] button')
    assert.equal(await el('.drawer input').inputValue(), '')
    await page.keyboard.press('Escape')
    await seen('.find:focus')
    await page.keyboard.press('Control+k')
    await seen('.drawer input:focus')
    await page.keyboard.press('Escape')
    if (full) {
      for (const width of [1920, 1366, 1024, 768, 390, 320]) {
        await size(width)
        await check()
        for (const a of await page.locator('footer a').all())
          assert.ok(
            await a.evaluate((n) => {
              n.scrollIntoView({ block: 'center' })
              const r = n.getBoundingClientRect()
              return n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            }),
            'covered navigation ' + width,
          )
        if (width === 390) {
          await page.evaluate(() => scrollTo(0, 0))
          await cap('home-mobile')
          await click('.browse')
          await click('.categories button:last-child')
          await seen('.drawer a[href="#exercise/ex-f06-01"]')
          await check()
          await click('.drawer .close')
          await seen('.browse:focus')
        }
      }
      await size(1366)
      await click('footer a:nth-child(3)')
      await seen('#t3-ext-def')
      await click('.brand')
      await click('.home nav a')
    } else await click('.home .primary')
    await seen('#t1-cyclic-def')
    assert.equal(await page.locator('[data-lesson]').count(), 19)
    await click('.mode button:first-child')
    await cap(mode + '-lesson')
    await click('[data-reminder="g-group"]')
    await seen('dialog')
    assert.equal(await page.locator('[data-jump]').count(), 0)
    await page.keyboard.press('Escape')
    await size(700, 840)
    await checkModeLabel('lesson-700')
    await click('[data-reminder="g-group"]')
    await seen('dialog[open]')
    const pop = await el('dialog[open]').evaluate((d) => {
      const r = d.getBoundingClientRect()
      const cs = getComputedStyle(d)
      return {
        bottom: r.bottom,
        top: r.top,
        vh: innerHeight,
        bg: cs.backgroundColor,
      }
    })
    assert.ok(pop.bottom >= pop.vh - 2, 'popover docked to bottom at 700x840: ' + JSON.stringify(pop))
    assert.ok(pop.top > pop.vh * 0.25, 'popover not stretched mid-screen at 700x840: ' + JSON.stringify(pop))
    assert.ok(
      pop.bg !== 'transparent' && !pop.bg.includes(', 0)') && (!pop.bg.startsWith('rgba(') || pop.bg.endsWith(', 1)')),
      'popover opaque background: ' + pop.bg,
    )
    await page.keyboard.press('Escape')
    await size(390, 844)
    await checkModeLabel('lesson-390')
    await size(1366, 850)
    await click('.outline')
    await click('.drawer a[href="#lesson/t1-subgroup-cyclic-thm"]')
    await seen('#t1-subgroup-cyclic-corr')
    await click('.mark')
    await page.evaluate(() => scrollTo(0, 420))
    await page.waitForTimeout(300)
    const box = await el('.brand').boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await seen('.syllabus progress[value="1"]')
    assert.match(await text('.chapter small'), /۱ از ۵/)
    await click('.home .primary')
    await seen('#t1-subgroup-cyclic-proof')
    await page.waitForTimeout(220)
    assert.ok(await page.evaluate(() => scrollY > 280), 'resume')
    assert.equal(await el('.mark').getAttribute('aria-pressed'), 'true')
    await page.reload()
    await seen('#t1-subgroup-cyclic-proof')
    await page.waitForTimeout(200)
    assert.ok(await page.evaluate(() => scrollY > 280), 'resume on reload')
    await click('.figure-action')
    await click('.lattice button:nth-of-type(4)')
    assert.match(await text('.figure .math-line'), /0, 6, 12/)
    assert.equal(await page.locator('.residues .visited').count(), 3)
    await click('.lattice button:nth-of-type(5)')
    assert.equal(await page.locator('.residues .visited').count(), 2)
    await click('.expand')
    await seen('.wide')
    const trap = await page.evaluate(() => {
      const pan = document.querySelector('.panel.wide')
      const summary = pan?.querySelector('details > summary')
      if (!pan || !summary) return { ok: false, reason: 'missing summary' }
      summary.focus()
      return { ok: document.activeElement === summary, summaryText: summary.textContent }
    })
    assert.ok(trap.ok, 'could not focus summary in wide panel: ' + JSON.stringify(trap))
    await page.keyboard.press('Tab')
    const wrapped = await page.evaluate(() => {
      const pan = document.querySelector('.panel.wide')
      const summary = pan?.querySelector('details > summary')
      return {
        inside: Boolean(pan?.contains(document.activeElement)),
        movedOffSummary: document.activeElement !== summary,
      }
    })
    assert.ok(wrapped.inside && wrapped.movedOffSummary, 'Tab from summary trapped in wide panel')
    await page.keyboard.press('Escape')
    await seen('.panel:not(.wide)')
    await page.keyboard.press('Escape')
    await page.locator('#panel').waitFor({ state: 'hidden' })
    await open('#lesson/t1-countability-generators', '.figure-action')
    await click('.figure-action')
    await seen('.clock')
    await cap(mode + '-clock')
    assert.equal(await page.locator('.persian-math').count(), 1)
    const activeClockColor = await el('.figure .segments button[aria-pressed="true"]').evaluate(
      (b) => getComputedStyle(b).color,
    )
    assert.equal(activeClockColor, 'rgb(9, 24, 57)', 'active clock button ink contrast')
    const pmSpacing = await el('.katex .persian-math').evaluate((n) => {
      const cs = getComputedStyle(n)
      return { ml: parseFloat(cs.marginLeft), mr: parseFloat(cs.marginRight) }
    })
    assert.ok(pmSpacing.ml > 0 && pmSpacing.mr > 0, '.persian-math margin-inline: ' + JSON.stringify(pmSpacing))
    await click('.segments button:nth-of-type(2)')
    assert.match(await text('.figure .math-line'), /0 → 2 → 4 → 6 → 0/)
    await click('.panel-tabs button:first-child')
    await click('.panel-tabs button:last-child')
    assert.match(await text('.figure .math-line'), /0 → 2 → 4 → 6 → 0/)
    await click('.clock ~ .controls button:first-child')
    await click('.clock ~ .controls button:last-child')
    assert.equal(await text('.figure .math-line'), '0 → 2')
    await click('.clock ~ .controls button:nth-child(2)')
    await page.waitForFunction(
      () =>
        document.querySelector('.clock ~ .controls [aria-pressed]')?.getAttribute('aria-pressed') ===
        'false',
    )
    assert.equal(await page.locator('.orbit-count .visited').count(), 4)
    await open('#lesson/t4-lagrange-thm', '#t4-lagrange-thm')
    await click('.tools button:first-child')
    await seen('.compare')
    assert.equal(await page.locator('.compare h3').count(), 2)
    await cap(mode + '-books')
    await click('.panel-tabs button:last-child')
    await seen('.plane')
    await click('.figure .segments button:last-child')
    assert.match(await text('.figure .math-line'), /5/)
    await click('.plane ~ .controls button')
    assert.match(await text('.figure .math-line'), /-4 .*3i.*5/)
    assert.equal(
      await el('.plane ~ .controls button bdi').getAttribute('dir'),
      'ltr',
      'rotation button bdi dir=ltr',
    )
    assert.equal(await el('.plane ~ .controls button bdi').innerText(), '۹۰°')
    await click('.plane ~ .controls button:last-child')
    assert.match(await text('.figure .math-line'), /3 \+ 4i/)
    const beforeDrag = await text('.figure .math-line')
    const pbox = await el('.plane').boundingBox()
    await page.mouse.move(pbox.x + pbox.width * 0.65, pbox.y + pbox.height * 0.3)
    await page.mouse.down()
    await page.mouse.move(pbox.x + pbox.width * 0.3, pbox.y + pbox.height * 0.72, { steps: 6 })
    await page.mouse.up()
    const afterDrag = await text('.figure .math-line')
    assert.notEqual(afterDrag, beforeDrag, 'partition SVG drag updates coordinates')
    assert.equal(await page.evaluate(() => window.getSelection()?.toString() ?? ''), '', 'no text selected on SVG drag')
    await el('[aria-label="بخش حقیقی"]').fill('0')
    await el('[aria-label="بخش موهومی"]').fill('1')
    assert.match(await text('.figure .math-line'), /z = 0 \+ 1i/)
    await el('[aria-label="بخش موهومی"]').focus()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await el('[aria-label="بخش موهومی"]').inputValue(), '-1', 'Im slider skips origin to -1')
    assert.match(await text('.figure .math-line'), /z = 0 − 1i/)
    await open('#lesson/t2-iso-def', '#t2-iso-def')
    assert.equal(await page.locator('table').count(), 2)
    const tableGap = await page.evaluate(() => {
      const ts = [...document.querySelectorAll('.table-scroll')].map((n) => n.getBoundingClientRect())
      return ts.length >= 2 ? ts[1].top - ts[0].bottom : 0
    })
    assert.ok(tableGap >= 16, 'vertical margin between consecutive tables: ' + tableGap)
    await click('.figure-action')
    await click('.cayley button')
    assert.match(await text('.figure .math-line'), /0 \+ 0/)
    await click('.cayley ~ button')
    assert.equal(await text('.cayley button'), 'e')
    await open('#lesson/t3-zn-zm-thm', '#t3-zn-zm-thm')
    await click('.figure-action')
    await seen('.ring canvas')
    await cap(mode + '-torus')
    await el('[aria-label="n"]').press('ArrowLeft')
    assert.match(await text('.result'), /۲ نقطه از ۴/)
    await click('.controls button:last-child')
    assert.match(await text('.figure .math-line'), /1, 1/)
    await click('.presets button:last-child')
    assert.match(await text('.result'), /۶ نقطه از ۱۸/)
    await click('.presets button:nth-child(2)')
    assert.match(await text('.result'), /۲ نقطه از ۴/)
    for (const [mv, nv] of [
      ['11', '7'],
      ['19', '13'],
      ['25', '21'],
      ['29', '17'],
    ]) {
      await el('[aria-label="m"]').fill(mv)
      await el('[aria-label="n"]').fill(nv)
    }
    await page.waitForTimeout(250)
    assert.match(await text('.figure .math-line'), /ℤ29 × ℤ17/)
    const torusStats = await canvasStats('.ring canvas')
    assert.ok(
      torusStats.variance > 120 && torusStats.nonWhiteRatio > 0.15,
      'torus 29x17 non-blank canvas: ' + JSON.stringify(torusStats),
    )
    const tbox = await el('.ring canvas').boundingBox()
    const beforeOrbit = await el('.ring canvas').screenshot()
    await page.mouse.move(tbox.x + tbox.width * 0.5, tbox.y + tbox.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(tbox.x + tbox.width * 0.72, tbox.y + tbox.height * 0.35, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(200)
    const afterOrbit = await el('.ring canvas').screenshot()
    assert.ok(!beforeOrbit.equals(afterOrbit), 'torus camera drag updates canvas')
    await page.locator('.figure button.reset:has-text("بازنشانی دوربین")').click()
    await page.waitForTimeout(200)
    const afterReset = await canvasStats('.ring canvas')
    assert.ok(afterReset.variance > 120, 'torus camera reset keeps valid render: ' + JSON.stringify(afterReset))
    await click('.presets button:nth-child(2)')
    assert.match(await text('.result'), /۲ نقطه از ۴/)
    await click('.presets button:last-child')
    assert.match(await text('.result'), /۶ نقطه از ۱۸/)
    const recoverStats = await canvasStats('.ring canvas')
    assert.ok(recoverStats.variance > 120, 'torus 3x6 recovers cleanly: ' + JSON.stringify(recoverStats))
    await open('#lesson/t5-coset-op-trap', '#t5-coset-op-trap')
    await click('.figure-action')
    await seen('.triangle canvas')
    await click('[aria-label="a = μ₂"]')
    await click('[aria-label="b = μ₃"]')
    assert.match(await text('.figure .math-line'), /ρ₂/)
    await click('.reverse')
    assert.match(await text('.figure .math-line'), /= ρ₁$/)
    await click('.reverse')
    await click('.figure .segments button:last-child')
    assert.match(await text('.result'), /برابرند/)
    assert.equal(await page.locator('.coset-list .common').count(), 6)
    await click('.sym-choice + .math-line + button')
    await seen('.triangle canvas')
    await click('.sym-choice + .math-line + button')
    await page.waitForTimeout(100)
    await cap(mode + '-triangle')
    await open('#exercise/ex-f06-01', '.exercise')
    assert.equal(await page.locator('[data-exercise]').count(), 20)
    const first = '#ex-f06-01',
      second = '#ex-f06-03'
    await click(first + ' .reveal')
    for (let i = 0; i < 3; i++) await click(second + ' .reveal')
    assert.equal(await page.locator(first + ' .hint').count(), 1)
    assert.equal(await page.locator('.solution').count(), 1)
    await seen(second + ' .solution')
    await page.reload()
    await seen(second + ' .solution')
    assert.equal(await page.locator(first + ' .hint').count(), 1)
    await click(second + ' .reset-steps')
    assert.equal(await page.locator('.hint').count(), 1)
    await click(first + ' .reset-steps')
    await page.locator(first).evaluate((el) => el.scrollIntoView())
    await page.waitForTimeout(200)
    await cap(mode + '-exercise-stream')
    await click('.mode button:first-child')
    await cap(mode + '-practice')
    await size(700, 840)
    await checkModeLabel('exercise-700')
    await size(390, 844)
    await checkModeLabel('exercise-390')
    await size(1366, 850)
    assert.equal(await page.locator('.trail button:disabled').count(), 2)
    assert.equal(await page.locator('.problem-title .difficulty svg path').count(), 3)
    await click('.problem-map a:nth-child(2)')
    await seen('.problem-map a:nth-child(2)[aria-current]')
    await click('.problem-map a:first-child')
    await seen('.problem-map a:first-child[aria-current]')
    await click('.reveal')
    await click('.chips button')
    await click('[data-jump]')
    await seen('#t1-cyclic-def')
    await click('.back')
    await seen('.hint')
    assert.equal(await page.locator('.hint').count(), 1)
    assert.equal(await page.locator('.solution').count(), 0)
    await click('.reveal')
    await click('.reveal')
    await seen('.solution')
    await cap(mode + '-exercise')
    await page.reload()
    await seen('.exercise')
    await check()
    if (full) {
      for (const width of [390, 320]) {
        await size(width)
        for (const t of course.topics)
          for (const b of t.blocks.filter((b) => !b.forBlockId)) {
            await open('#lesson/' + b.id, '#' + b.id)
            await check()
            for (const button of await page.locator('.tools button').all()) {
              await button.click()
              await seen('.panel')
              await check()
              if (await button.evaluate((b) => b.classList.contains('figure-action'))) {
                await seen('.figure')
                if (['t3-zn-zm-thm', 't5-coset-op-trap'].includes(b.id)) await seen('.figure canvas')
                if (width === 390) await cap('mobile-' + b.id)
              }
              await click('[aria-label="بستن پنل"]')
            }
          }
      }
      for (const e of course.exercises) {
        await open('#exercise/' + e.id, '.exercise')
        if (await el('.solution').isVisible()) await click('.reveal')
        for (let i = 0; i < 3; i++) await click('.reveal')
        await seen('.solution')
        assert.equal(await page.locator('.hint').count(), 2)
        await check()
      }
    }
    assert.equal(fonts.size, 4)
    console.log(mode, 'OK, 4 bundled Persian fonts, no external requests', errors.length)
  } catch (e) {
    await cap('error')
    console.error(page.url(), errors.slice(-4))
    throw e
  } finally {
    await page.close()
    server.closeAllConnections()
    server.close()
  }
}
try {
  await run('offline')
  await run('pages')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
