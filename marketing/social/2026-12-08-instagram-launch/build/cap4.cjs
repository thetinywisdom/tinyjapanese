// Today after a week away: 50 things learned, nothing opened for 7 days, most of them due.
const { open, seed } = require('./lib.cjs'); const path = require('path')
;(async () => {
  for (const mode of ['light', 'dark']) {
    const p = seed({ mode, daysAway: 7, due: 40 })
    let { browser, page } = await open({ mode, progress: p })
    await page.screenshot({ path: path.join(__dirname, 'shots', `week-today-${mode}.png`) })
    console.log(await page.evaluate(() => document.body.innerText.slice(0, 260).replace(/\n+/g, ' | ')))
    await browser.close()
    ;({ browser, page } = await open({ mode, dsf: 3, progress: p }))
    const b = await page.getByRole('heading', { name: 'Review' }).locator('xpath=ancestor::section').boundingBox()
    await page.screenshot({ path: path.join(__dirname, 'shots', `week-review-${mode}.png`), clip: { x: b.x - 2, y: b.y - 2, width: b.width + 4, height: b.height + 4 } })
    await browser.close()
  }
})()
