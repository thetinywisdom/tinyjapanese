// Real tile rows from Progress (kana, kanji, words, grammar, verb forms), for Post 6 options.
const { open, seed } = require('./lib.cjs'); const path = require('path'); const fs = require('fs')
const kana = JSON.parse(fs.readFileSync('/home/user/tinyjapanese/src/content/data/kana.json'))
;(async () => {
  for (const mode of ['light', 'dark']) {
    const p = seed({ mode, kanji: 40, words: 40, gram: 20, forms: ['masu','masen','mashita','masendeshita','nai','te','ta'] })
    kana.slice(0, 30).forEach((k, i) => { p.items['kana:' + k.char] = { id: 'kana:' + k.char, learnedAt: 0, dueAt: Date.UTC(2027,0,1), intervalDays: i % 3 ? 30 : 4, streak: i % 3 ? 5 : 2, lapses: 0, lastReviewedAt: 0, reviews: 4 } })
    const { browser, page } = await open({ mode, dsf: 3, path: 'progress', h: 2400, progress: p })
    for (const [name, label] of [['kana','Hiragana'],['kanji','N5 kanji'],['words','N5 words'],['grammar','N5 grammar'],['verbs','Verb forms']]) {
      const head = page.locator('main a', { hasText: new RegExp('^' + label) }).first()
      const box = await head.evaluate((a) => { const r = a.parentElement.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })
      await page.screenshot({ path: path.join(__dirname, 'shots', `row-${name}-${mode}.png`), clip: { x: box.x - 2, y: box.y - 2, width: box.w + 4, height: box.h + 4 }, fullPage: true })
    }
    await browser.close()
  }
})()
