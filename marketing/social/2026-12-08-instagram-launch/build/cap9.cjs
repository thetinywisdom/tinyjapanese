// Post 6 C, round 2: the same N3 learner, now with every kana learned and the verb forms seen as a whole section.
const { open, NOW } = require('./lib.cjs'); const path = require('path'); const fs = require('fs')
const D = '/home/user/tinyjapanese/src/content/data/'
const C = (l) => JSON.parse(fs.readFileSync(D + `course-${l}.json`))
const DAY = 864e5
const FORMS = ['masu','masen','mashita','masendeshita','nai','te','ta','nakatta','potential','volitional','tara','ba','imperative','passive','causative','causative-passive']
;(async () => {
  for (const mode of ['light', 'dark']) {
    const items = {}
    const add = (id, mastered) => { items[id] = { id, learnedAt: NOW - 400 * DAY, dueAt: NOW + 40 * DAY, intervalDays: mastered ? 60 : 4, streak: mastered ? 6 : 2, lapses: 0, lastReviewedAt: NOW - 5 * DAY, reviews: 8 } }
    JSON.parse(fs.readFileSync(D + 'kana.json')).forEach((k) => add('kana:' + k.char, true))
    for (const l of ['n5', 'n4', 'n3']) { const c = C(l); c.kanji.forEach((k, i) => add('kanji:' + k.char, l !== 'n3' || i % 5 !== 4)); c.words.slice(0, l === 'n3' ? 60 : c.words.length).forEach((w, i) => add('word:' + w.id, i % 4 !== 3)) }
    JSON.parse(fs.readFileSync(D + 'grammar-index.json')).filter(g => g.level === 'N3').slice(0, 24).forEach((g, i) => add('grammar:' + g.id, i % 3 !== 2))
    FORMS.slice(0, 9).forEach((f, i) => add('form:' + f, i < 8))
    const p = { version: 1, items, settings: { theme: mode, color: 'ai', startLevel: 'N3', placement: {}, sound: false }, updatedAt: NOW }
    let { browser, page } = await open({ mode, dsf: 3, path: 'progress', h: 3600, progress: p })
    for (const [name, label] of [['kana-n3', 'Hiragana'], ['verbs-n3', 'Verb forms']]) {
      const head = page.locator('main a', { hasText: new RegExp('^' + label) }).first()
      if (!(await head.count())) { console.log('missing', label); continue }
      const box = await head.evaluate((a) => { const r = a.parentElement.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })
      await page.screenshot({ path: path.join(__dirname, 'shots', `row-${name}-${mode}.png`), clip: { x: box.x - 2, y: box.y - 2, width: box.w + 4, height: box.h + 4 }, fullPage: true })
    }
    await browser.close()
    ;({ browser, page } = await open({ mode, dsf: 3, path: 'progress/verbs', h: 1200, progress: p }))
    await page.screenshot({ path: path.join(__dirname, 'shots', `verbs-page-${mode}.png`) })
    await browser.close()
  }
})()
