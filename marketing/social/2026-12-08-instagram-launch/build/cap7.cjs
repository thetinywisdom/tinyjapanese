// One real tile from each Progress row, shot large, for Post 6 option C.
const { open, seed } = require('./lib.cjs'); const path = require('path'); const fs = require('fs')
const kana = JSON.parse(fs.readFileSync('/home/user/tinyjapanese/src/content/data/kana.json'))
;(async () => {
  for (const mode of ['light', 'dark']) {
    const p = seed({ mode, kanji: 40, words: 40, gram: 20, forms: ['masu','masen','mashita','masendeshita','nai','te','ta'] })
    kana.slice(0, 30).forEach((k, i) => { p.items['kana:' + k.char] = { id: 'kana:' + k.char, learnedAt: 0, dueAt: Date.UTC(2027,0,1), intervalDays: 30, streak: 5, lapses: 0, lastReviewedAt: 0, reviews: 4 } })
    const { browser, page } = await open({ mode, dsf: 6, path: 'progress', h: 2400, progress: p })
    for (const [name, label] of [['kana','Hiragana'],['kanji','N5 kanji'],['words','N5 words'],['grammar','N5 grammar'],['verbs','Verb forms']]) {
      const tile = page.locator('main a', { hasText: new RegExp('^' + label) }).first().locator('xpath=..').locator('li').first()
      const b = await tile.boundingBox()
      await page.screenshot({ path: path.join(__dirname, 'shots', `tile-${name}-${mode}.png`), clip: { x: b.x - 4, y: b.y - 4, width: b.width + 8, height: b.height + 8 } })
    }
    await browser.close()
  }
})()
