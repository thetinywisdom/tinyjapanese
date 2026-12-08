// Crops of real app elements (cards), with the deck layers behind hidden and 2px of page kept around the edge.
const { open, seed, grammar } = require('./lib.cjs')
const path = require('path')
const hide = (page) => page.addStyleTag({ content: '[aria-hidden="true"].pointer-events-none.absolute{visibility:hidden!important}' })
const shoot = async (page, name, mode) => {
  const b = await page.locator('[data-slot="card"]').first().boundingBox()
  await page.screenshot({ path: path.join(__dirname, 'shots', `${name}-${mode}.png`), clip: { x: b.x - 2, y: b.y - 2, width: b.width + 4, height: b.height + 4 } })
}
;(async () => {
  for (const mode of ['light', 'dark']) {
    const idx = grammar.findIndex(g => g.id === 'n5-te-mo-ii')
    for (const [name, o] of [['teform', { path: 'verbs', dsf: 3, progress: seed({ mode }) }], ['grammar', { path: 'grammar', dsf: 3, progress: seed({ mode, gram: idx }) }], ['deskcard', { path: 'learn', w: 1280, h: 800, dsf: 3, progress: seed({ mode }) }]]) {
      const { browser, page } = await open({ mode, ...o })
      await hide(page); await page.waitForTimeout(200); await shoot(page, name, mode); await browser.close()
    }
    // the answer note: learn the te-form, then type たべりて for 食べる
    const { browser, page } = await open({ mode, path: 'verbs', dsf: 3, progress: seed({ mode }) })
    for (let i = 0; i < 4; i++) { await page.getByRole('button', { name: /Next|Practice it|Start practice/ }).last().click(); await page.waitForTimeout(500) }
    for (let i = 0; i < 9; i++) {
      if ((await page.evaluate(() => document.body.innerText)).includes('たべる')) { await page.getByRole('textbox').pressSequentially('taberite'); await page.getByRole('textbox').press('Enter'); await page.waitForTimeout(1200); break }
      await page.getByRole('textbox').pressSequentially('a'); await page.getByRole('textbox').press('Enter'); await page.waitForTimeout(800)
      await page.getByRole('button', { name: 'Continue' }).click(); await page.waitForTimeout(700)
    }
    await shoot(page, 'note', mode); await browser.close()
  }
})()
