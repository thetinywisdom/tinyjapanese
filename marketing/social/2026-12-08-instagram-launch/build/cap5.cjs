// The real end of a lesson: learn 山 川 日 月 木 (N5 kanji 20 → 25), answering every question from the course data.
const { open, seed, n5 } = require('./lib.cjs'); const path = require('path'); const { toRomaji } = require('wanakana')
const rom = (kana) => kana.split('ん').map((p) => toRomaji(p)).join('nn')
async function answer(page) {
  const mark = page.locator('form mark')
  if (await mark.count()) {
    const [word, start, part] = await mark.evaluate((m) => {
      const plain = (n) => { const c = n.cloneNode(true); if (c.querySelectorAll) c.querySelectorAll('rt, rp').forEach((r) => r.remove()); return c.textContent ?? '' }
      let at = 0; for (let n = m.previousSibling; n; n = n.previousSibling) at += [...plain(n)].length
      return [plain(m.parentElement), at, plain(m)]
    })
    let sound = n5.words.find((w) => w.word === word)?.reading
    for (const k of n5.kanji) k.readings.forEach((r, i) => { const h = k.highlights[i]; if (r.example?.word === word && h?.start === start && [...word].slice(h.start, h.end).join('') === part) sound = h.sound })
    await page.getByRole('textbox').pressSequentially(rom(sound)); await page.getByRole('textbox').press('Enter')
  } else if (await page.getByRole('textbox').count()) {
    const t = await page.locator('form').first().evaluate((f) => { const c = f.cloneNode(true); c.querySelectorAll('rt, rp').forEach((r) => r.remove()); return c.innerText })
    const w = n5.words.find((w) => t.includes(w.word)) ; if (!w) throw new Error('unknown question: ' + t)
    await page.getByRole('textbox').pressSequentially(rom(w.reading)); await page.getByRole('textbox').press('Enter')
  } else if (!(await page.getByText('What does it mean?').count())) {
    console.log('STATE', await page.evaluate(() => document.body.innerText.replace(/\n+/g, ' | ').slice(0, 300)))
    const b = page.getByRole('button', { name: /Next|Continue|Check/ }); if (await b.count()) await b.last().click(); await page.waitForTimeout(600); return
  } else {
    const prompt = await page.getByText('What does it mean?').evaluate((e) => { const c = e.nextElementSibling.cloneNode(true); c.querySelectorAll('rt, rp').forEach((r) => r.remove()); return c.textContent })
    const meaning = n5.kanji.find((k) => k.char === prompt)?.meaning ?? n5.words.find((w) => w.word === prompt).meaning
    await page.getByRole('button', { name: meaning, exact: true }).click()
  }
  await page.waitForTimeout(500)
  const next = page.getByRole('button', { name: 'Next', exact: true }); if (await next.count()) await next.click()
  await page.waitForTimeout(500)
}
;(async () => {
  for (const mode of ['light', 'dark']) {
    const ki = n5.kanji.findIndex(k => k.char === '山')
    const { browser, page } = await open({ mode, dsf: 3, path: 'learn', progress: seed({ mode, kanji: ki, words: 0, forms: [], gram: 0, due: 0 }) })
    for (let i = 0; i < 8 && !(await page.getByRole('textbox').count()) && !(await page.getByText('What does it mean?').count()); i++) { await page.getByRole('button', { name: /Next|Practice these|Start practice/ }).last().click(); await page.waitForTimeout(500) }
    const done = page.getByRole('heading', { name: /You learned/ })
    for (let n = 0; n < 40 && !(await done.count()); n++) await answer(page)
    await page.waitForTimeout(3500)
    console.log(mode, await page.evaluate(() => document.body.innerText.replace(/\n+/g, ' | ')))
    await page.screenshot({ path: path.join(__dirname, 'shots', `lessonend-full-${mode}.png`) })
    await browser.close()
  }
})()
