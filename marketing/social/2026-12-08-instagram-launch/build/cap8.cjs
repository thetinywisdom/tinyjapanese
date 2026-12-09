// N3 rows from Progress, for Post 6 C: a learner who knew N3 kanji but not the grammar.
const { open, NOW } = require('./lib.cjs'); const path = require('path'); const fs = require('fs')
const D = '/home/user/tinyjapanese/src/content/data/'
const C = (l) => JSON.parse(fs.readFileSync(D + `course-${l}.json`))
const DAY = 864e5
;(async () => {
  for (const [mode, gram] of [['light', 0], ['dark', 0], ['light', 24], ['dark', 24]]) {
    const items = {}
    const add = (id, mastered) => { items[id] = { id, learnedAt: NOW - 400 * DAY, dueAt: NOW + 40 * DAY, intervalDays: mastered ? 60 : 4, streak: mastered ? 6 : 2, lapses: 0, lastReviewedAt: NOW - 5 * DAY, reviews: 8 } }
    for (const l of ['n5', 'n4', 'n3']) { const c = C(l); c.kanji.forEach((k, i) => add('kanji:' + k.char, l !== 'n3' || i % 5 !== 4)); c.words.slice(0, l === 'n3' ? 60 : c.words.length).forEach((w, i) => add('word:' + w.id, i % 4 !== 3)) }
    JSON.parse(fs.readFileSync(D + 'grammar-index.json')).filter(g => g.level === 'N3').slice(0, gram).forEach((g, i) => add('grammar:' + g.id, i % 3 !== 2))
    const p = { version: 1, items, settings: { theme: mode, color: 'ai', startLevel: 'N3', placement: {}, sound: false }, updatedAt: NOW }
    const { browser, page } = await open({ mode, dsf: 3, path: 'progress', h: 3600, progress: p })
        for (const [name, label] of (gram ? [['grammar-n3b', 'N3 grammar']] : [['kanji-n3', 'N3 kanji'], ['words-n3', 'N3 words'], ['grammar-n3', 'N3 grammar']])) {
      const head = page.locator('main a', { hasText: new RegExp('^' + label) }).first()
      if (!(await head.count())) { console.log('missing', label); continue }
      const box = await head.evaluate((a) => { const r = a.parentElement.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })
      await page.screenshot({ path: path.join(__dirname, 'shots', `row-${name}-${mode}.png`), clip: { x: box.x - 2, y: box.y - 2, width: box.w + 4, height: box.h + 4 }, fullPage: true })
    }
    await browser.close()
  }
})()
