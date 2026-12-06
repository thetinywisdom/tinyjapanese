import { expect, test, type Page } from '@playwright/test'
import { toRomaji } from 'wanakana'
import course from '../src/content/data/course-n5.json' with { type: 'json' }

/** Answers the question on screen from the course data, the way a learner who studied the cards would. */
async function answerRight(page: Page) {
  const mark = page.locator('form mark')
  if (await mark.count()) {
    // Text as written, without the furigana over it.
    const [word, start, part] = await mark.evaluate((m) => {
      const plain = (n: Node) => {
        const c = n.cloneNode(true)
        if (c instanceof Element) c.querySelectorAll('rt, rp').forEach((r) => r.remove())
        return c.textContent ?? ''
      }
      let at = 0
      for (let n = m.previousSibling; n; n = n.previousSibling) at += [...plain(n)].length
      return [plain(m.parentElement!), at, plain(m)] as const
    })
    let sound = course.words.find((w) => w.word === word)?.reading
    for (const k of course.kanji)
      k.readings.forEach((r, i) => {
        const h = k.highlights[i]
        if (r.example?.word === word && h?.start === start && [...word].slice(h.start, h.end).join('') === part) sound = h.sound
      })
    await page.getByRole('textbox').pressSequentially(toRomaji(sound!))
    await page.getByRole('textbox').press('Enter')
  } else {
    const prompt = await page.getByText('What does it mean?').evaluate((e) => {
      const c = e.nextElementSibling!.cloneNode(true) as Element
      c.querySelectorAll('rt, rp').forEach((r) => r.remove())
      return c.textContent!
    })
    const meaning = course.kanji.find((k) => k.char === prompt)?.meaning ?? course.words.find((w) => w.word === prompt)!.meaning
    await page.getByRole('button', { name: meaning, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Next', exact: true }).click()
}

test('a whole lesson is kept, after a reload and offline', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // The welcome's level check: read both kana, then stop at the N5 word, so lessons start with N5.
  await page.getByRole('button', { name: 'Get started' }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'a', exact: true }).click()
  await page.getByRole('button', { name: 'ka', exact: true }).click()
  await page.getByRole('button', { name: 'Not yet' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Start first lesson' }).click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Practice these 5' }).click()
  await page.getByRole('button', { name: 'Start practice' }).click()
  const done = page.getByRole('heading', { name: 'You learned 5 kanji' })
  for (let n = 0; n < 30 && !(await done.isVisible()); n++) {
    await expect(page.getByRole('textbox').or(page.getByText('What does it mean?')).or(done)).toBeVisible()
    if (await done.isVisible()) break
    await answerRight(page)
  }
  await expect(done).toBeVisible()
  await page.getByRole('link', { name: 'Done', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('progressbar', { name: 'N5 kanji: 5 of 79' })).toBeVisible()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('progressbar', { name: 'N5 kanji: 5 of 79' })).toBeVisible()
})
