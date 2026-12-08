const { open, seed, n5, grammar } = require('./lib.cjs')
const out = 'shots/'
;(async () => {
  for (const mode of ['light', 'dark']) {
    const card = (page) => page.locator('[data-slot="card"]').first()
    // 1 answer note
    let { browser, page } = await open({ mode, path: 'verbs', dsf: 3, progress: seed({ mode }) })
    for (let i = 0; i < 4; i++) { await page.getByRole('button', { name: /Next|Practice it|Start practice/ }).last().click(); await page.waitForTimeout(500) }
    for (let i = 0; i < 9; i++) {
      const t = await page.evaluate(() => document.body.innerText)
      if (t.includes('たべる')) { await page.getByRole('textbox').pressSequentially('taberite'); await page.getByRole('textbox').press('Enter'); await page.waitForTimeout(1200); break }
      await page.getByRole('textbox').pressSequentially('a'); await page.getByRole('textbox').press('Enter'); await page.waitForTimeout(800)
      await page.getByRole('button', { name: 'Continue' }).click(); await page.waitForTimeout(700)
    }
    console.log(mode, 'cards', await page.locator('[data-slot="card"]').count())
    await card(page).screenshot({ path: `${out}note-${mode}.png` })
    await browser.close()
    // 2 te-form rule
    ;({ browser, page } = await open({ mode, path: 'verbs', dsf: 3, progress: seed({ mode }) }))
    await card(page).screenshot({ path: `${out}teform-${mode}.png` })
    await browser.close()
    // 3 grammar
    const idx = grammar.findIndex(g => g.id === 'n5-te-mo-ii')
    ;({ browser, page } = await open({ mode, path: 'grammar', dsf: 3, progress: seed({ mode, gram: idx }) }))
    await card(page).screenshot({ path: `${out}grammar-${mode}.png` })
    await browser.close()
    // 4 kanji sheet, 食 learned
    ;({ browser, page } = await open({ mode, path: 'progress/n5-kanji', dsf: 3, h: 1000, progress: seed({ mode, kanji: 62, due: 0 }) }))
    await page.getByRole('button', { name: /食/ }).first().click(); await page.waitForTimeout(1200)
    const dlg = page.getByRole('dialog')
    const box = await dlg.boundingBox(); const close = await page.getByRole('button', { name: 'Close' }).boundingBox()
    console.log('sheet', box, close)
    await page.screenshot({ path: `${out}sheet-${mode}.png`, clip: { x: box.x, y: box.y, width: box.width, height: close.y - 8 - box.y } })
    await page.screenshot({ path: `${out}sheet-full-${mode}.png` })
    await browser.close()
    // 5 Today after 9 days away, real phone size
    ;({ browser, page } = await open({ mode, progress: seed({ mode, daysAway: 9 }) }))
    await page.screenshot({ path: `${out}today-${mode}.png` })
    await browser.close()
    // 6 desktop lesson
    ;({ browser, page } = await open({ mode, path: 'learn', w: 1280, h: 800, progress: seed({ mode }) }))
    await page.screenshot({ path: `${out}desk-${mode}.png` })
    await card(page).screenshot({ path: `${out}deskcard-${mode}.png` })
    await browser.close()
  }
})()
