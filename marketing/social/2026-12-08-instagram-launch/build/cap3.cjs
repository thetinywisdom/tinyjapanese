// The 日曜日 reading question and the app's reply to typing ひ, from the N5 lesson 山 川 日 月 木.
const { open, seed, n5 } = require('./lib.cjs'); const path = require('path')
;(async () => {
  for (const mode of ['light', 'dark']) {
    const ki = n5.kanji.findIndex(k => k.char === '山')
    const { browser, page } = await open({ mode, dsf: 3, path: 'learn', progress: seed({ mode, kanji: ki, words: 0, forms: [], gram: 0, due: 0 }) })
    for (let i = 0; i < 8 && !(await page.getByRole('textbox').count()); i++) { await page.getByRole('button', { name: /Next|Practice these|Start practice/ }).last().click(); await page.waitForTimeout(500) }
    if (!(await page.evaluate(() => document.body.innerText)).includes('In 日曜日')) throw new Error('first question is not 日曜日')
    await page.waitForTimeout(600)
    const b = await page.locator('[data-slot="card"]').first().boundingBox()
    const clip = (h) => ({ x: b.x - 2, y: b.y - 2, width: b.width + 4, height: h + 4 })
    await page.screenshot({ path: path.join(__dirname, 'shots', `question-${mode}.png`), clip: clip(b.height) })
    await page.getByRole('textbox').pressSequentially('hi'); await page.getByRole('textbox').press('Enter'); await page.waitForTimeout(1000)
    const hint = await page.getByText('reading of').last().boundingBox()
    await page.mouse.click(5, 700); await page.waitForTimeout(300)
    await page.screenshot({ path: path.join(__dirname, 'shots', `hint-${mode}.png`), clip: clip(hint.y + hint.height + 6 - b.y) })
    await browser.close()
  }
})()
