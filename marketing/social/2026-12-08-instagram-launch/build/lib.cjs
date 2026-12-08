const { chromium } = require('playwright')
const fs = require('fs')
const D = '/home/user/tinyjapanese/src/content/data/'
const n5 = JSON.parse(fs.readFileSync(D + 'course-n5.json'))
const grammar = JSON.parse(fs.readFileSync(D + 'grammar-index.json'))
const NOW = new Date('2026-12-08T09:00:00Z').getTime()
const DAY = 864e5
function seed({ mode = 'light', kanji = 30, words = 20, forms = ['masu','masen','mashita','masendeshita','nai'], gram = 9, due = 6, daysAway = 0, without = [] } = {}) {
  const items = {}
  let n = 0
  const add = (id) => {
    const isDue = n < due
    items[id] = { id, learnedAt: NOW - 30 * DAY, dueAt: isDue ? NOW - (daysAway || 1) * DAY : NOW + (3 + (n % 9)) * DAY, intervalDays: isDue ? 2 : 8 + (n % 30), streak: isDue ? 1 : 3 + (n % 4), lapses: 0, lastReviewedAt: NOW - (daysAway + 2) * DAY, reviews: 3 }
    n++
  }
  n5.kanji.filter(k => !without.includes(k.char)).slice(0, kanji).forEach(k => add('kanji:' + k.char))
  n5.words.slice(0, words).forEach(w => add('word:' + w.id))
  forms.forEach(f => add('form:' + f))
  grammar.filter(g => !without.includes(g.id)).slice(0, gram).forEach(g => add('grammar:' + g.id))
  return { version: 1, items, settings: { theme: mode, color: 'ai', startLevel: 'N5', placement: {}, sound: false }, updatedAt: NOW }
}
async function open({ mode = "light", w = 390, h = 844, progress, path = "", dsf = 2 } = {}) {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, colorScheme: mode, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await ctx.addInitScript(({ p, NOW }) => {
    if (!localStorage.getItem('tj.progress')) localStorage.setItem('tj.progress', JSON.stringify(p))
    sessionStorage.setItem('komichi.logo-played', '1')
    const RealDate = Date
    // fixed clock and seeded random so the same screen comes out each time
    class FD extends RealDate { constructor(...a) { a.length ? super(...a) : super(NOW) } static now() { return NOW } }
    globalThis.Date = FD
    let s = 42; Math.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
  }, { p: progress || seed({ mode }), NOW })
  const page = await ctx.newPage()
  await page.goto('http://localhost:5199/tinyjapanese/' + path)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  return { browser, page }
}
module.exports = { open, seed, n5, grammar, NOW }
