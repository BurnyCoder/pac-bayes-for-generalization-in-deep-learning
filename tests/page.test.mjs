// Check the browser's actual reading order and the tables against Poppler's source rows.
// https://playwright.dev/docs/api/class-page and https://nodejs.org/api/test.html
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

let browser, page
const errors = []
before(async () => {
  browser = await chromium.launch()
  page = await browser.newPage({viewport: {width: 1366, height: 900}})
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.url()))
  await page.goto(process.env.PAGE_URL || new URL('../docs/index.html', import.meta.url).href)
  await page.evaluate(() => document.fonts.ready)
})
after(async () => browser?.close())

test('original title and event link to the slides and recording', async () => {
  assert.equal(await page.locator('h1 a').getAttribute('href'), 'https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf')
  assert.equal(await page.getByRole('link', {name:'Warwick CS Colloquium'}).getAttribute('href'), 'https://www.youtube.com/watch?v=lvLpmWYVYDY')
  assert.doesNotMatch(await page.locator('body').innerText(), /hiring|visiting positions|Greetings!|Codex|GitHub|[\\]frac|[$]{2}/i)
  const slides = await page.locator('[data-slide]').evaluateAll(nodes => nodes.flatMap(n => n.dataset.slide.split(' ').map(Number)))
  for (let i=1; i<=55; i++) if (i!==2) assert.ok(slides.includes(i), 'Missing slide '+i)
})

test('prerequisites precede dependent clauses, including local redefinitions', async () => {
  const ids = await page.locator('body [id]').evaluateAll(ns => ns.map(n => n.id))
  assert.equal(ids.length, new Set(ids).size)
  for (const chain of [
    ['inputs','outputs','space','sample','algorithm','risks','gap','classical'],
    ['hypotheses','algorithm','confidence','gap','bounds','prior','posterior','kl','mcallester'],
    ['optimum','draw-optimum'], ['moment','f-divergence','power','hostile-bound','absolute','holder'],
    ['hype','remove-coordinate','self-inequalities','self-class','self-proof','mgf','signed-again','unbounded-bound'],
    ['dimensions','weights','network','sign','linear','linear-loss','linear-bound','two-layer','sampling','deep','results','references']
  ]) {
    let last = -1
    for (const id of chain) {
      assert.ok(ids.indexOf(id) > last, 'Missing or out of order: '+id)
      last = ids.indexOf(id)
    }
  }
  const tex = await page.locator('annotation').allTextContents()
  assert.ok(tex.length > 120)
  assert.equal(await page.locator('.katex-error').count(),0)
  assert.equal(tex.length, await page.locator('math').count())
})

test('all references, table cells and figure resources survive', async () => {
  const source = JSON.parse(await readFile('tmp/extracted.json','utf8'))
  assert.deepEqual(await page.locator('.bibliography li').allTextContents(), source.references.flatMap(g => g.items))
  const scores = await page.locator('#scores tbody tr').evaluateAll(rows => rows.map(row => [...row.cells].map(c=>c.textContent.trim())))
  assert.deepEqual(scores, source.scores)
  assert.equal(await page.locator('table').count(),2)
  const figures = await page.locator('img').evaluateAll(async ns => Promise.all(ns.map(async n => {
    await n.decode()
    return n.getAttribute('src')
  })))
  assert.deepEqual(figures.sort(), Object.keys(source.figures).map(f=>'figures/'+f+'.png').sort())
  assert.deepEqual(errors,[])
})

test('all fragment links resolve and only wide equations and tables may scroll', async () => {
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:860})
    const bad = await page.evaluate(async () => {
      await document.fonts.ready
      const missing = [...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1)))
      const overflow = [...document.querySelectorAll('body, section, article, p, li, figure, h1, h2, h3, nav, header')].filter(n => n.scrollWidth > n.clientWidth+2 && n.clientWidth)
      return [...missing,...overflow].map(n => [n.tagName,n.id,n.innerText.slice(0,55)])
    })
    assert.deepEqual(bad,[], 'Viewport '+width+': '+JSON.stringify(bad))
  }
})
