import { expect, test, type Page } from '@playwright/test'

const SITE = 'http://localhost:4174'

const field = (page: Page, place: 'top' | 'end' = 'top') => page.getByRole('textbox', { name: 'Your email' }).nth(place === 'top' ? 0 : 1)
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
/** Step 2 of the sign-up. They're on the list by then. */
const ASKED = 'Which phone do you use?'
const THANKS = 'Thanks for joining'
/** Waits until this word of step 1 is the question, and a little more: a new question takes no taps for 200 ms. */
async function word(page: Page, kanji: string) {
  await expect(page.locator('.only[lang=ja]')).toHaveText(kanji)
  await page.waitForTimeout(250)
}

/** Answers for the endpoint, and keeps what the page sent. */
async function endpoint(page: Page, ...statuses: number[]) {
  const sent: unknown[] = []
  await page.route('**/api/subscribe', async (route) => {
    sent.push(route.request().postDataJSON())
    const status = statuses[sent.length - 1] ?? 200
    await route.fulfill({ status, json: status === 200 ? { ok: true, pass: 'p.1' } : { ok: false } })
  })
  await page.route('**/api/phone', async (route) => {
    sent.push(route.request().postDataJSON())
    await route.fulfill({ status: 200, json: { ok: true } })
  })
  return sent
}

test('a sign-up sends only the email, and the level check stays where it was', async ({ page }) => {
  const sent = await endpoint(page)
  await page.goto(SITE)
  await button(page, 'Find my level').click()
  await button(page, 'Skip step 1').click()
  await field(page).fill('learner@example.com')
  await button(page, 'Join the waitlist').first().click()
  await expect(page.locator('.first .ask2')).toBeFocused()
  await expect(page.getByRole('heading', { name: ASKED })).toHaveCount(2)
  await expect(page.getByText('Step 2 of 3')).toBeVisible()
  expect(sent).toEqual([{ email: 'learner@example.com', website: '' }])
})

for (const [width, height, place, status, says] of [
  [1440, 790, 'top', 502, 'Nobimichi didn’t get your email address'],
  [390, 664, 'top', 502, 'Nobimichi didn’t get your email address'],
  [1440, 790, 'top', 429, 'You’re not on the waitlist yet'],
  [390, 664, 'top', 429, 'You’re not on the waitlist yet'],
  [320, 454, 'top', 429, 'You’re not on the waitlist yet'],
  [320, 454, 'end', 429, 'You’re not on the waitlist yet'],
] as const) {
  test(`at ${width} × ${height} a sign-up at the ${place} that gets a ${status} says so in view, keeps the email, and can be tried again`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await endpoint(page, status, 200)
    await page.goto(SITE)
    await field(page, place).fill('learner@example.com')
    await field(page, place).press('Enter')
    // The form they didn’t use keeps its message empty and hidden, so there’s only one.
    const message = page.getByRole('status')
    await expect(message).toContainText(says)
    await expect(message).toBeInViewport({ ratio: 1 })
    await expect(field(page, place)).toHaveValue('learner@example.com')
    await field(page, place).press('Enter')
    await expect(page.getByRole('heading', { name: ASKED }).nth(place === 'top' ? 0 : 1)).toBeVisible()
  })
}

test('the button to join stays the same size while it sends', async ({ page }) => {
  await page.route('**/api/subscribe', () => {})
  await page.goto(SITE)
  const join = page.locator('.first .join .btn')
  const before = await join.boundingBox()
  await field(page).fill('learner@example.com')
  await join.click()
  await expect(join).toHaveText('Joining…')
  expect(await join.boundingBox()).toEqual(before)
})

test('a second tap right after the next question came doesn’t answer it', async ({ page }) => {
  await page.goto(SITE)
  await button(page, 'Find my level').click()
  // Taps the same spot as soon as the next word is there, as a finger would that's still tapping.
  await page.evaluate(() => {
    const spot = document.querySelector('.answers2 .answer')!.getBoundingClientRect()
    const word = () => document.querySelector('.only[lang=ja]')?.textContent
    const first = word()
    new MutationObserver((_, seen) => {
      if (word() === first) return
      seen.disconnect()
      ;(document.elementFromPoint(spot.x + spot.width / 2, spot.y + spot.height / 2)!.closest('button') as HTMLElement).click()
    }).observe(document.querySelector('.lsn')!, { childList: true, subtree: true, characterData: true })
  })
  await button(page, 'でんしゃ').click()
  await expect(page.locator('.only[lang=ja]')).toHaveText('学校')
  // Long enough for a right answer to move on: the answers are shuffled, so the tap can land on that one too.
  await page.waitForTimeout(2000)
  expect(await page.locator('.only[lang=ja]').allTextContents()).toEqual(['学校'])
})

test('what comes in is set down as slowly as the design system says, also once the build has shortened its CSS', async ({ page }) => {
  await endpoint(page)
  await page.goto(SITE)
  // Each part that's set down from a little higher, or turns to its tilt, and for how long. The stones' walk isn't one.
  await page.evaluate(() => {
    const animate = Element.prototype.animate
    const moves: [string, unknown][] = []
    Object.assign(window, { moves })
    Element.prototype.animate = function (frames, options) {
      const from = (frames as Keyframe[])[0]
      for (const [what, start] of [['translate', '0 -12px'], ['transform', 'rotate(0deg)']]) if (from[what] === start) moves.push([what, (options as KeyframeAnimationOptions).duration])
      return animate.call(this, frames, options)
    }
  })
  const moves = () => page.evaluate(() => (window as unknown as { moves: [string, unknown][] }).moves.splice(0))
  const times = (all: [string, unknown][]) => Object.fromEntries(['translate', 'transform'].map((what) => [what, [...new Set(all.filter(([w]) => w === what).map(([, time]) => time))]]))

  await field(page).fill('learner@example.com')
  await field(page).press('Enter')
  await expect(page.locator('.first .ask2')).toBeFocused()
  // The question, 2 answers and the button. The answers also turn to their tilt.
  const asked = await moves()
  expect(asked.filter(([what]) => what === 'translate')).toHaveLength(4)
  expect(times(asked)).toEqual({ translate: [630], transform: [750] })

  await button(page, 'Find my level').click()
  await word(page, '電車')
  expect(times(await moves())).toEqual({ translate: [630], transform: [750] })
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`a passed level turns gold and stays gold, and the stones look right after it (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto(SITE)
    await button(page, 'Find my level').click()
    for (const [kanji, reading] of [['電車', 'でんしゃ'], ['学校', 'がっこう'], ['台風', 'たいふう'], ['出発', 'しゅっぱつ']]) {
      await word(page, kanji)
      await button(page, reading).click()
    }
    await expect(page.locator('.stair .ask')).toHaveCount(1)
    await expect(page.locator('.stair .goldst')).toHaveCount(2)
    await word(page, '過去')
    await button(page, 'Skip step 1').click()
    await expect(page.locator('.stair .goldst')).toHaveCount(2)
    // Nothing of the movement is left on a stone, the title or an answer.
    await expect.poll(() => page.evaluate(() => document.querySelector('.quiz')!.getAnimations({ subtree: true }).length)).toBe(0)
    const stones = await page.locator('.stone .pt').evaluateAll((all) => all.map((el) => getComputedStyle(el)).map((s) => [s.backgroundImage.includes('linear-gradient'), s.backgroundColor, s.zIndex]))
    expect(stones.map(([gold]) => gold)).toEqual([true, true, false, false, false])
    expect(new Set(stones.slice(2).map(String)).size).toBe(1)
  })
}

test('the level check runs to a result with the keyboard alone', async ({ page }) => {
  await page.goto(SITE)
  const press = async (name: string) => {
    await button(page, name).focus()
    await page.keyboard.press('Enter')
  }
  await press('Find my level')
  for (const [kanji, reading] of [['電車', 'でんしゃ'], ['学校', 'がっこう']]) {
    await word(page, kanji)
    await press(reading)
  }
  await word(page, '台風')
  await press('Not sure')
  await press('Next')
  await expect(page.getByRole('heading', { name: 'Your level after step 1: about N5' })).toBeFocused()
  await press('Next: Find the mistake')
  await press('Skip step 2')
  await press('I can read it')
  await press('Next')
  await press('Not yet')
  await press('Next')
  await expect(page.getByRole('heading', { name: 'Your level is about N5' })).toBeFocused()
  await expect(page.getByText('You can start with N4')).toBeVisible()
})

/** What a visitor would see go wrong: a part that's taller than the window, text that's cut off, or two readings that touch. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = []
    if (document.documentElement.scrollWidth > innerWidth) out.push(`scrolls sideways ${document.documentElement.scrollWidth - innerWidth}px`)
    for (const part of document.querySelectorAll<HTMLElement>('.first, .second, .last')) {
      if (part.offsetHeight > innerHeight) out.push(`taller than the window: .${part.className} by ${part.offsetHeight - innerHeight}px`)
    }
    // The tiles at the ends of the row and the names of the features may go past the edge, and nothing else.
    for (const el of document.querySelectorAll('a, button, input, h1, h2, h3, p, .card, .klogo, .phone')) {
      const { left, right, width } = el.getBoundingClientRect()
      if (width > 1 && !el.closest('.toc') && (left < -1 || right > innerWidth + 1)) out.push(`cut off: ${el.textContent}`)
    }
    // Nothing covers anything else: the buttons at the edge of a part stay clear of what's above them.
    for (const cue of document.querySelectorAll('.cue, .foots')) {
      const { top, bottom, left, right } = cue.getBoundingClientRect()
      for (const el of document.querySelectorAll('.first .join .st > *, .lsn .under > *, .lsn .card, .lsn .answers2, .last .bottom')) {
        const box = el.getBoundingClientRect()
        if (box.height && box.bottom > top + 1 && box.top < bottom && box.right > left && box.left < right) out.push(`${cue.textContent} covers: ${el.textContent}`)
      }
    }
    for (const word of document.querySelectorAll('.stone:not(.off) .pt.w > span')) {
      if (word.getBoundingClientRect().width > word.parentElement!.offsetWidth) out.push(`wider than its tile: ${word.textContent}`)
    }
    const readings = [...document.querySelectorAll('.lsn rt span')].map((el) => [el.textContent, el.getBoundingClientRect()] as const).filter(([, box]) => box.width > 0)
    readings.forEach(([a, x], i) =>
      readings.slice(i + 1).forEach(([b, y]) => {
        if (Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3 && Math.min(x.right, y.right) > Math.max(x.left, y.left)) out.push(`readings touch: ${a} ${b}`)
      }),
    )
    return out
  })

const MISTAKE_AT = [5, 5, 1, 3, 4]

/** Goes through every level of steps 2 and 3, the longest screens, and calls `look` on each. */
async function walk(page: Page, look: (name: string) => Promise<void>) {
  await page.goto(SITE)
  await look('opening')
  // On a phone the first question is there from the start.
  if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
  await look('step 1')
  await button(page, 'Not sure').click()
  await look('step 1, missed')
  await button(page, 'Next').click()
  await look('between')
  await button(page, 'Next: Find the mistake').click()
  for (const [level, at] of MISTAKE_AT.entries()) {
    await look(`step 2, question ${level + 1}`)
    await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(at).click()
    await look(`step 2, answer ${level + 1}`)
    await button(page, 'Next').click()
  }
  await button(page, 'Next: Can you read the sentence?').click()
  for (let level = 1; level <= 5; level++) {
    await look(`step 3, question ${level}`)
    await button(page, 'I can read it').click()
    await look(`step 3, answer ${level}`)
    await button(page, 'Next').click()
  }
  await look('result')
}

const SIZES = [[390, 664], [375, 553], [320, 568], [1280, 633], [1366, 620], [1440, 790], [1024, 700], [1024, 600]]
for (const [width, height] of SIZES) {
  test(`at ${width} × ${height} every part fits the window and nothing is cut off, at every level`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await walk(page, async (name) => expect.soft(await problems(page), name).toEqual([]))
  })

  test(`at ${width} × ${height} each feature shows its own words and its own screen, whole`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    const names = await page.locator('.toc button').allTextContents()
    expect(names).toHaveLength(9)
    for (const [n, name] of names.entries()) {
      await page.locator('[data-step]').nth(n).evaluate((step) => scrollTo({ top: step.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
      await expect(page.locator('.toc [aria-current=true]'), name).toHaveText(name)
      await expect(page.locator('.say.on'), name).toHaveCSS('opacity', '1')
      for (const part of ['.toc [aria-current=true]', '.say.on h3', '.say.on p', '.screens']) await expect(page.locator(part), `${name}: ${part}`).toBeInViewport({ ratio: 0.99 })
      const gap = await page.evaluate(() => document.querySelector('.screens')!.getBoundingClientRect().top - document.querySelector('.say.on p')!.getBoundingClientRect().bottom)
      if (width < 900) expect(gap, `${name}: the words stay above the phone`).toBeGreaterThanOrEqual(0)
      expect(await page.locator('.screens img.on').evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBeGreaterThan(375)
    }
  })
}

test('with the keyboard on a phone, each name comes into view whole, clear of the faded edges', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  const names = page.getByRole('navigation', { name: 'What’s in the app' }).getByRole('button')
  await names.first().focus()
  for (let n = 1; n < await names.count(); n++) {
    await page.keyboard.press('Tab')
    await expect(names.nth(n)).toBeFocused()
    await expect.poll(() => names.nth(n).evaluate((name) => { const box = name.getBoundingClientRect(); return box.left >= 40 && box.right <= innerWidth - 40 }), { message: `name ${n + 1}` }).toBe(true)
  }
})

// With less motion, a name came to the middle at once when it got the focus: between the press and the release.
// The click then landed beside it, and nothing happened.
for (const how of ['click', 'tap'] as const) {
  test(`on a phone with less motion, a ${how} on a name goes to that feature`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce', hasTouch: how === 'tap', isMobile: how === 'tap' })
    const page = await context.newPage()
    await page.goto(SITE)
    await page.locator('[data-step]').first().evaluate((step) => scrollTo({ top: step.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
    for (const name of ['Kanji', 'Grammar', 'Your answers', 'Kana']) {
      const button = page.locator('.toc').getByRole('button', { name, exact: true })
      await (how === 'tap' ? button.tap() : button.click())
      await expect(page.locator('.toc [aria-current=true]'), name).toHaveText(name)
    }
    await context.close()
  })
}

test('a tap on a name goes straight to that feature', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 790 })
  await page.goto(SITE)
  await button(page, 'What’s in the app').click()
  await expect(page.locator('.features')).toBeFocused()
  await page.locator('.toc').getByRole('button', { name: 'Kana' }).click()
  await expect(page.locator('.say.on h3')).toHaveText('Read and write all 208 kana')
  await expect.poll(() => page.locator('[data-step]').nth(8).evaluate((step) => Math.round(step.getBoundingClientRect().top))).toBe(0)
  await expect(page.locator('.say.on h3')).toHaveText('Read and write all 208 kana')
})

test('a tap on any name leaves the page at that feature, also one tap right after the other', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 })
  await page.goto(SITE)
  const names = page.locator('.toc button')
  const top = (n: number) => page.locator('[data-step]').nth(n).evaluate((step) => Math.round(step.getBoundingClientRect().top))
  await page.locator('[data-step]').first().evaluate((step) => scrollTo({ top: step.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
  for (const n of [1, 8, 0, 4, 3, 7, 2]) {
    await names.nth(n).evaluate((name: HTMLElement) => name.click())
    expect.soft(await top(n), `name ${n + 1}, at once`).toBe(0)
  }
  await expect(page.locator('html')).toHaveAttribute('style', '')
  await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'y mandatory')
  expect(await top(2)).toBe(0)
  await expect(page.locator('.say.on')).toHaveAttribute('data-name', 'Your answers')
})

// A phone held sideways, low laptop windows, and phones and laptops at 200% zoom.
for (const [width, height] of [[568, 320], [667, 331], [844, 340], [844, 390], [932, 390], [960, 440], [1024, 500], [1280, 599], [640, 316], [320, 400], [195, 332], [160, 284]]) {
  test(`at ${width} × ${height} the page scrolls down, the level check can be finished, and the features follow each other`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const heights: number[] = []
    await walk(page, async (name) => {
      const found = await problems(page)
      expect.soft(found.filter((problem) => !problem.startsWith('taller')), name).toEqual([])
      if (name !== 'opening' && name !== 'result') heights.push(await page.locator('.quiz').evaluate((quiz) => quiz.getBoundingClientRect().height))
    })
    if (width >= 520 && width < 900) expect(new Set(heights.map(Math.round)), 'the level check keeps one height, so nothing jumps').toEqual(new Set([420]))
    await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'none')
    await expect(page.locator('.toc')).toBeHidden()
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.say')].map((say, n) => {
        const words = say.getBoundingClientRect(), screen = document.querySelectorAll('.screens img:not(.more)')[n].getBoundingClientRect()
        return { name: getComputedStyle(say, '::before').content, shown: getComputedStyle(say).opacity, top: Math.min(words.top, screen.top), bottom: Math.max(words.bottom, screen.bottom), screen: screen.width, apart: screen.left >= words.right || screen.top >= words.bottom, inside: words.left >= 0 && Math.max(words.right, screen.right) <= innerWidth }
      }),
    )
    expect(rows.map((row) => row.name)).toEqual(['Find your level', 'Review and Practice', 'Your answers', 'Kanji', 'Verb forms', 'Grammar', 'Words', 'Progress', 'Kana'].map((name) => `"${name}"`))
    for (const [n, row] of rows.entries()) {
      expect(row, row.name).toMatchObject({ shown: '1', apart: true, inside: true })
      expect(row.screen, row.name).toBeGreaterThan(130)
      if (n) expect(row.top, `${row.name} comes after the one before`).toBeGreaterThanOrEqual(rows[n - 1].bottom)
    }
  })
}

// The headline (Dec 24): where it takes two lines, it breaks after "hard." and nowhere else.
// At 200% zoom (160 px) the type keeps its size, so "This makes it easier." may take two lines there.
test('the headline breaks only after "hard.", also where the browser doesn’t even out the lines', async ({ page }) => {
  for (const [width, height] of [[160, 284], [320, 568], [340, 640], [360, 640], [375, 553], [390, 664], [430, 739], [844, 390], [1280, 600], [1440, 780], [1440, 810]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.addStyleTag({ content: ':root{--even-lines:wrap!important}' })
    await page.evaluate(() => document.fonts.ready)
    const { tops, over, spare } = await page.evaluate(() => {
      const h1 = document.querySelector('h1')!
      const walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT)
      const letters: { top: number; left: number; right: number }[] = []
      while (walk.nextNode())
        for (let i = 0; i < walk.currentNode.textContent!.length; i++) {
          const range = document.createRange()
          range.setStart(walk.currentNode, i)
          range.setEnd(walk.currentNode, i + 1)
          const box = range.getBoundingClientRect()
          if (box.width && walk.currentNode.textContent![i].trim()) letters.push({ top: Math.round(box.top), left: box.left, right: box.right })
        }
      const first = 'Japanese is hard.'.replaceAll(' ', '').length // letters only: spaces are left out below
      const second = letters.slice(first)
      return {
        tops: [letters.slice(0, first), second].map((line) => [...new Set(line.map((l) => l.top))]),
        over: Math.max(...letters.map((l) => l.right)) - innerWidth,
        // room left beside the longer line, so a small difference in how Safari draws the letters can't bring back a third line
        spare: h1.clientWidth - (Math.max(...second.map((l) => l.right)) - Math.min(...second.map((l) => l.left))),
      }
    })
    expect.soft(tops[0].length, `"Japanese is hard." on one line at ${width} × ${height}`).toBe(1)
    if (width >= 280) expect.soft(tops[1].length, `"This makes it easier." on one line at ${width} × ${height}`).toBe(1)
    if (width >= 280 && width < 375) expect.soft(spare, `room to spare beside "This makes it easier." at ${width} × ${height}`).toBeGreaterThanOrEqual(6)
    expect.soft(over, `${width} × ${height}`).toBeLessThanOrEqual(0)
  }
})

test('two feature titles keep their last words together, also where the browser doesn’t even out the lines', async ({ page }) => {
  for (const [width, height] of [[300, 568], [320, 568], [375, 553], [390, 664], [402, 681], [430, 739], [667, 331], [844, 390], [1024, 768], [1440, 810]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.addStyleTag({ content: ':root{--even-lines:wrap!important}' })
    await page.evaluate(() => document.fonts.ready)
    for (const words of ['your imagination', 'you know']) {
      const lines = await page.evaluate((words) => {
        const title = [...document.querySelectorAll('.say h3')].find((h3) => h3.textContent!.endsWith(words))!
        const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
        const tops: number[] = []
        while (walk.nextNode())
          for (let i = 0; i < walk.currentNode.textContent!.length; i++) {
            const range = document.createRange()
            range.setStart(walk.currentNode, i)
            range.setEnd(walk.currentNode, i + 1)
            const box = range.getBoundingClientRect()
            if (box.width) tops.push(Math.round(box.top))
          }
        return new Set(tops.slice(-words.length)).size
      }, words)
      expect.soft(lines, `${words}, ${width} × ${height}`).toBe(1)
    }
  }
})

test('on every phone, the words of a feature stay clear of the list above them and the screen below', async ({ page }) => {
  // Without motion, the words that wait for their turn are already in their place.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [[320, 568], [340, 640], [341, 640], [359, 640], [360, 640], [375, 553], [390, 664], [430, 739]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    const gaps = await page.evaluate(() => {
      const box = (selector: string, part: ParentNode = document) => part.querySelector(selector)!.getBoundingClientRect()
      return [...document.querySelectorAll('.say')].flatMap((say) => [box('h3', say).top - box('.toc').bottom, box('.show .screens').top - box('p', say).bottom])
    })
    expect.soft(Math.min(...gaps), `${width} × ${height}`).toBeGreaterThanOrEqual(8)
  }
})

test('every button with words is as tall as the next', async ({ page }) => {
  for (const [width, height] of [[390, 664], [320, 568], [844, 390], [1440, 810]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
    expect.soft(await button(page, 'Not sure').evaluate((el) => (el as HTMLElement).offsetHeight), `${width} × ${height}`).toBe(56)
  }
})

test('the button after a step stays on one line, also in a low window on a computer', async ({ page }) => {
  for (const [width, height] of [[1280, 680], [1440, 810], [390, 664], [320, 568]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
    await word(page, '電車')
    await button(page, 'Skip step 1').click()
    // Step 2 starts at N5: missing it ends the step.
    await page.waitForTimeout(250)
    await button(page, 'Not sure').click()
    await button(page, 'Next').click()
    const next = button(page, 'Next: Can you read the sentence?')
    expect.soft(await next.evaluate((el) => (el as HTMLElement).offsetHeight), `${width} × ${height}`).toBe(56)
  }
})

// Safari's bigger text makes the page larger, like a narrower window: a 320 phone at 200% is 160 wide. There the button may take 2 lines.
test('the button after a step is never cut off or wider than the window, on a 320 phone and with bigger text', async ({ page }) => {
  for (const [width, height, zoom] of [[320, 568, '100%'], [320, 480, '100%'], [214, 379, '150%'], [160, 284, '200%']] as const) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
    await word(page, '電車')
    await button(page, 'Skip step 1').click()
    await page.waitForTimeout(250)
    await button(page, 'Not sure').click()
    await button(page, 'Next').click()
    const fit = await button(page, 'Next: Can you read the sentence?').evaluate((el) => {
      const { left, right } = el.getBoundingClientRect()
      return { inside: left >= 0 && right <= innerWidth, cut: el.scrollWidth > el.clientWidth, sideways: document.documentElement.scrollWidth > innerWidth }
    })
    expect.soft(fit, `${width} × ${height}, like a 320 phone at ${zoom}`).toEqual({ inside: true, cut: false, sideways: false })
  }
})

/** Step 2 at this level: the right pieces of the levels before it are tapped. Reduce Motion: no hop to wait for. */
async function stepTwo(page: Page, level: number) {
  await page.goto(SITE)
  if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
  await word(page, '電車')
  await button(page, 'Skip step 1').click()
  for (const at of MISTAKE_AT.slice(0, level)) {
    await page.waitForTimeout(250)
    await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(at).click()
    await button(page, 'Next').click()
  }
  await page.waitForTimeout(250)
}

for (const [width, height, gap] of [[1440, 900, 20], [1280, 680, 10], [390, 664, 16], [375, 553, 8]] as const) {
  test(`at ${width} × ${height} the task line stands ${gap} above its question in steps 2 and 3`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    const above = (question: string) =>
      page.evaluate((question) => Math.round(document.querySelector(question)!.getBoundingClientRect().top - document.querySelector('.lsn .qh')!.getBoundingClientRect().bottom), question)
    await stepTwo(page, 0)
    expect.soft(await above('.mid.bld'), 'step 2').toBe(gap)
    await button(page, 'Not sure').click()
    await button(page, 'Next').click()
    await button(page, 'Next: Can you read the sentence?').click()
    expect.soft(await above('.card.qc'), 'step 3').toBe(gap)
  })
}

for (const [width, height] of [[1440, 900], [2560, 1440], [1280, 680], [390, 844], [390, 664]] as const) {
  test(`at ${width} × ${height} the question and the answer stand in the middle, as much space above them as under them, in every step`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    /** Between the top line and the buttons at the bottom: the space above the question and under it. */
    const spaces = () =>
      page.evaluate(() => {
        const parts = [...document.querySelector('.lsn')!.children].filter((el) => getComputedStyle(el).position !== 'absolute' && el.getBoundingClientRect().height > 0)
        // The answer card of step 2 has room under it for its shadow: the card itself is what's seen.
        const box = (el: Element) => (el.matches('.mid.ap') ? el.querySelector('.card')! : el).getBoundingClientRect()
        const question = parts.slice(1, -1)
        return { above: Math.round(box(question[0]).top - box(parts[0]).bottom), under: Math.round(box(parts.at(-1)!).top - box(question.at(-1)!).bottom) }
      })
    const look = async (name: string) => {
      await page.waitForTimeout(400)
      const { above, under } = await spaces()
      expect.soft(Math.abs(above - under), `${name}: ${above} above, ${under} under`).toBeLessThanOrEqual(3)
    }
    await page.goto(SITE)
    if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
    await word(page, '電車')
    await look('step 1')
    await button(page, 'Not sure').click()
    await look('step 1, its answer')
    await button(page, 'Next').click()
    await look('step 1 done')
    await button(page, 'Next: Find the mistake').click()
    await look('step 2')
    await button(page, 'Not sure').click()
    await look('step 2, its answer')
    await button(page, 'Next').click()
    await look('step 2 done')
    await button(page, 'Next: Can you read the sentence?').click()
    await look('step 3')
    await button(page, 'I can read it').click()
    await look('step 3, with its meaning')
  })
}

for (const [width, height, words] of [[1440, 900, 'Join the waitlist'], [2560, 1440, 'Join the waitlist'], [390, 844, 'Join waitlist'], [320, 568, 'Join waitlist']] as const) {
  test(`at ${width} × ${height} the result stands in the middle, "${words}" and "Try again" are the same size, and "${words}" goes to the email field`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    let sent = 0
    await page.route('**/api/subscribe', (route) => {
      sent++
      return route.abort()
    })
    await page.goto(SITE)
    if (await button(page, 'Find my level').count()) await button(page, 'Find my level').click()
    for (const name of ['Skip step 1', 'Skip step 2', 'Not yet', 'Next']) await button(page, name).click()
    await expect(page.getByRole('heading', { name: 'You’re a beginner' })).toBeVisible()
    await page.waitForTimeout(400)
    const look = await page.evaluate(() => {
      const lsn = document.querySelector('.lsn')!
      const parts = [...lsn.children].filter((el) => getComputedStyle(el).position !== 'absolute' && el.getBoundingClientRect().height > 0).map((el) => el.getBoundingClientRect())
      // On a computer the result has no top line: the frame's inside edge is above it.
      const top = document.querySelector('.ltop')!.getBoundingClientRect().height > 0 ? parts.shift()!.bottom : lsn.getBoundingClientRect().top + parseFloat(getComputedStyle(lsn).borderTopWidth)
      const size = (el: Element) => [Math.round(el.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().height)]
      const [main, again] = document.querySelectorAll('.lsn .under button')
      // "kana or N5" is on one line, never with N5 alone.
      const text = document.querySelector('.mid.end .card b')!.firstChild!
      const at = (word: string) => {
        const range = document.createRange()
        range.setStart(text, text.textContent!.indexOf(word))
        range.setEnd(text, text.textContent!.indexOf(word) + word.length)
        return range.getBoundingClientRect().top
      }
      return {
        above: Math.round(parts[0].top - top),
        under: Math.round(parts.at(-1)!.top - parts.at(-2)!.bottom),
        main: size(main),
        again: size(again),
        kanaOrN5: Math.abs(at('kana') - at('N5')) < 4,
      }
    })
    expect.soft(Math.abs(look.above - look.under), `${look.above} above, ${look.under} under`).toBeLessThanOrEqual(3)
    expect.soft(look.again, 'Try again').toEqual(look.main)
    expect.soft(look.main[1]).toBe(56)
    expect.soft(look.kanaOrN5).toBe(true)
    await page.locator('.quiz').getByRole('button', { name: words, exact: true }).click()
    const field = page.getByLabel('Your email').first()
    await expect(field).toBeFocused()
    await expect(field).toBeInViewport({ ratio: 1 })
    await expect(field).toHaveValue('')
    expect(sent).toBe(0)
  })
}

test('"Try again" under the result clears the gold and starts over', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(SITE)
  await button(page, 'Find my level').click()
  for (const [kanji, reading] of [['電車', 'でんしゃ'], ['学校', 'がっこう'], ['台風', 'たいふう'], ['出発', 'しゅっぱつ']]) {
    await word(page, kanji)
    await button(page, reading).click()
  }
  await word(page, '過去')
  for (const name of ['Skip step 1', 'Skip step 2', 'Not yet', 'Next']) await button(page, name).click()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(page.locator('.stair .goldst')).toHaveCount(2)
  await button(page, 'Try again').click()
  await expect(page.locator('.ltop')).toContainText('Step 1 of 3')
  await expect(page.locator('.stair .goldst')).toHaveCount(0)
})

for (const [width, height, scrolls] of [[320, 520, true], [1280, 633, true], [1440, 900, false]] as const) {
  test(`at ${width} × ${height} a card that scrolls fades softly at an edge only where there's more, and its last line comes fully into view`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await stepTwo(page, 3)
    await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(MISTAKE_AT[3]).click()
    const area = page.locator('.mid.ap')
    const edges = () =>
      area.evaluate((el) => {
        const mask = getComputedStyle(el).maskImage || getComputedStyle(el).getPropertyValue('-webkit-mask-image')
        const next = document.querySelector('.lsn .under .btn')!.getBoundingClientRect()
        const box = el.getBoundingClientRect()
        const words = [...el.querySelectorAll('h3, p, .gj')].map((w) => w.getBoundingClientRect())
        return {
          top: el.hasAttribute('data-up'),
          bottom: el.hasAttribute('data-down'),
          gradient: /gradient/.test(mask),
          // The fade is inside the card's own area: it never lies over Next or the stones.
          clearOfNext: box.bottom <= next.top + 0.5,
          lastLineInView: words.at(-1)!.bottom <= Math.min(box.bottom, next.top) + 0.5,
        }
      })
    if (!scrolls) {
      expect(await edges()).toMatchObject({ top: false, bottom: false, lastLineInView: true })
      return
    }
    await page.waitForTimeout(250)
    expect.soft(await edges(), 'at the start').toMatchObject({ top: false, bottom: true, gradient: true, clearOfNext: true })
    await area.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
    await page.waitForTimeout(100)
    expect.soft(await edges(), 'at the end').toEqual({ top: true, bottom: false, gradient: true, clearOfNext: true, lastLineInView: true })
  })
}

/** The gaps between the lines of a text: a line with readings starts at the top of its readings. */
const lineGaps = (page: Page, text: string) =>
  page.locator(text).evaluate((p) => {
    const words: DOMRect[] = []
    const readings: DOMRect[] = []
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent!.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const boxes = [...range.getClientRects()].filter((r) => r.width > 0)
      if (node.parentElement!.closest('rt')) readings.push(...boxes)
      else words.push(...boxes)
    }
    // Words whose middles are close are one line.
    const lines: { top: number; bottom: number; middle: number }[] = []
    for (const box of words) {
      const middle = (box.top + box.bottom) / 2
      const line = lines.find((l) => Math.abs(l.middle - middle) < 6)
      if (line) {
        line.top = Math.min(line.top, box.top)
        line.bottom = Math.max(line.bottom, box.bottom)
      } else lines.push({ top: box.top, bottom: box.bottom, middle })
    }
    lines.sort((a, b) => a.top - b.top)
    // A reading belongs to the line it stands on.
    for (const reading of readings) {
      const line = lines.find((l) => reading.bottom >= l.top - 8 && reading.bottom <= l.top + 12)
      if (line) line.top = Math.min(line.top, reading.top)
    }
    return lines.slice(1).map((line, i) => Math.round(line.top - lines[i].bottom))
  })

for (const [width, height] of [[1440, 900], [390, 664], [320, 568]] as const) {
  test(`at ${width} × ${height} the lines of How to use are evenly apart, with room for readings only where a line has them`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await stepTwo(page, 0)
    for (const [level, at] of MISTAKE_AT.entries()) {
      await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(at).click()
      const gaps = await lineGaps(page, '.ap .why')
      if (gaps.length) expect.soft(Math.max(...gaps) - Math.min(...gaps), `level ${level + 1}: gaps ${gaps.join(', ')}`).toBeLessThanOrEqual(3)
      await button(page, 'Next').click()
      await page.waitForTimeout(250)
    }
  })
}

for (const [width, height] of [[1440, 900], [1280, 680], [390, 664], [375, 553], [320, 568]] as const) {
  test(`at ${width} × ${height} the card after Find the mistake is whole and above Next`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    const look = async (name: string) => {
      const card = await page.locator('.mid.ap').evaluate((area) => {
        const box = (el: Element) => el.getBoundingClientRect()
        const card = area.querySelector('.card')!
        const lines = [...card.querySelectorAll('h3, p, .gj, .nb, .aj')]
        const red = [...card.querySelectorAll('*')].filter((el) => {
          const [r, g, b] = (getComputedStyle(el).color.match(/\d+/g) ?? []).map(Number)
          return r - Math.max(g, b) > 60
        })
        const next = box(document.querySelector('.lsn .under .btn')!).top
        const seen = Math.min(box(area).bottom, next)
        return {
          // Under the stones, or under the top line where the stones aren't shown.
          underTheTop: box(card).top >= box(document.querySelector('.stair')!.checkVisibility() ? document.querySelector('.stair')! : document.querySelector('.ltop')!).bottom,
          whole: box(card).bottom <= seen + 0.5,
          // On a 320 phone the longest cards scroll a little, and all their words stay in view.
          wordsInView: lines.every((el) => box(el).bottom <= seen + 0.5),
          aboveNext: box(card).bottom <= next,
          past: lines.filter((el) => box(el).right > box(card).right + 0.5 || box(el).left < box(card).left - 0.5).map((el) => el.textContent),
          sideways: document.documentElement.scrollWidth > innerWidth,
          red: red.length,
          wrong: /wrong/i.test(card.textContent!),
        }
      })
      expect.soft(card, name).toEqual({ underTheTop: true, whole: width === 320 ? expect.any(Boolean) : true, wordsInView: true, aboveNext: width === 320 ? expect.any(Boolean) : true, past: [], sideways: false, red: 0, wrong: false })
      expect.soft(await button(page, 'Next').evaluate((el) => el.getBoundingClientRect().height), `${name}: Next on one line`).toBe(56)
    }
    const frame = () => page.locator('.lsn').evaluate((el) => el.getBoundingClientRect().height)

    await stepTwo(page, 0)
    const before = await frame()
    for (const [level, at] of MISTAKE_AT.entries()) {
      await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(at).click()
      await look(`found, level ${level + 1}`)
      if (width >= 900) expect.soft(await frame(), `found, level ${level + 1}: the phone keeps its height`).toBe(before)
      if (level === 3) {
        // 中止せざるを得なかった breaks only after を, and only where the card is narrow.
        const rows = await page.locator('.gsl .gj').first().locator(':scope > .nb').evaluateAll((phrases) => new Set(phrases.map((el) => Math.round(el.getBoundingClientRect().top))).size)
        expect.soft(rows, 'Say: 中止せざるを / 得なかった').toBe(width === 1280 || width === 320 ? 2 : 1)
      }
      await button(page, 'Next').click()
      await page.waitForTimeout(250)
    }

    // The longest: another piece tapped in the last level.
    await stepTwo(page, 4)
    await page.getByRole('group', { name: 'Which part has the mistake?' }).getByRole('button').nth(2).click()
    await look('another piece, level 5')

    await stepTwo(page, 0)
    await button(page, 'Not sure').click()
    await look('Not sure')
  })
}

test('on a phone held sideways, no strip for Safari’s bars lies over the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto(SITE)
  const strips = () => page.locator('.bar').evaluateAll((bars) => bars.filter((bar) => (bar as HTMLElement).offsetHeight).length)
  expect(await strips()).toBe(0)
  await button(page, 'What’s in the app').click()
  await expect(page.locator('html')).toHaveClass(/dark-top/)
  expect(await strips()).toBe(0)
})

for (const [width, height] of [[667, 331], [844, 390], [932, 390]]) {
  test(`at ${width} × ${height} each new question starts at the top of the screen`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    // Rounded to the nearest pixel; "+ 0" counts -0 (a part of a pixel above) as 0.
    const top = () => page.locator('.quiz').evaluate((quiz) => Math.round(quiz.getBoundingClientRect().top) + 0)
    const tapFromBelow = async (name: string) => {
      const next = button(page, name)
      await next.evaluate((el) => scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight + 40))
      expect(await top(), `before ${name}`).not.toBe(0)
      await next.click()
      expect(await top(), `after ${name}`).toBe(0)
    }
    if (width >= 900) await button(page, 'Find my level').click()
    await tapFromBelow('Not sure')
    await tapFromBelow('Next')
    await expect(page.locator('.res')).toBeInViewport({ ratio: 1 })
    await tapFromBelow('Next: Find the mistake')
    await tapFromBelow('Skip step 2')
  })
}

test('on a phone held sideways, a right answer stays where it is until the next word', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 667, height: 331 })
  await page.goto(SITE)
  // Rounded to the nearest pixel; "+ 0" counts -0 (a part of a pixel above) as 0.
  const top = () => page.locator('.quiz').evaluate((quiz) => Math.round(quiz.getBoundingClientRect().top) + 0)
  await page.locator('.quiz').evaluate((quiz) => scrollTo(0, quiz.getBoundingClientRect().top + scrollY + 60))
  // Measured in the page right after the tap: the next word is only 300 ms away.
  const after = await button(page, 'でんしゃ').evaluate(async (answer: HTMLElement) => {
    answer.click()
    await new Promise(requestAnimationFrame)
    return Math.round(document.querySelector('.quiz')!.getBoundingClientRect().top)
  })
  expect(after).toBe(-60)
  await expect.poll(top).toBe(0)
})

test('on an upright phone, the page stays where it is between questions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  await page.locator('.first .cue').click()
  const before = await page.evaluate(() => scrollY)
  for (const name of ['Not sure', 'Next', 'Next: Find the mistake', 'Skip step 2']) {
    await button(page, name).click()
    expect(await page.evaluate(() => scrollY), name).toBe(before)
  }
})

test('a tap shows Safari’s grey square only on buttons with no pressed look of their own', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  const square = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'))
  const none = 'rgba(0, 0, 0, 0)'
  for (const own of ['.btn', '.answer', '.btn2', '.txtbtn']) expect.soft(await square(own), own).toBe(none)
  for (const plain of ['.cue', '.toc button']) expect.soft(await square(plain), plain).not.toBe(none)
  await button(page, 'Skip step 1').click()
  expect(await square('.blk')).toBe(none)
})

test('holding a button doesn’t select its words, and the Japanese in an answer can be copied', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  for (const own of ['.btn', '.answer', '.btn2', '.txtbtn']) await expect.soft(page.locator(own).first(), own).toHaveCSS('user-select', 'none')
  await button(page, 'Not sure').click()
  await expect(page.locator('.lsn .card').first()).not.toHaveCSS('user-select', 'none')
  await button(page, 'Next').click()
  await button(page, 'Next: Find the mistake').click()
  await expect(page.locator('.blk').first()).toHaveCSS('user-select', 'none')
})

test('the arrow to the level check stays clear of the phone, the headline and the edge of the window', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [[900, 480], [912, 370], [1024, 600], [1024, 768], [1280, 633], [1366, 768], [1440, 810], [1920, 1080], [1920, 1200]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    const room = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      const arrow = box('.try'), drawn = box('.try g'), words = box('.try span'), phone = box('.lsn'), title = box('h1')
      return { phone: arrow.left - phone.right, fromTop: phone.top - arrow.top, title: title.top - Math.max(drawn.bottom, words.bottom), words: words.left - drawn.right, edge: innerWidth - words.right, top: Math.min(drawn.top, words.top) }
    })
    const at = `${width} × ${height}`
    expect.soft(Math.round(room.phone), at).toBe(9)
    expect.soft(Math.round(room.fromTop), `${at}: level with the top of the phone`).toBe(8)
    expect.soft(room.title, at).toBeGreaterThanOrEqual(30)
    expect.soft(room.words, at).toBeGreaterThanOrEqual(7)
    expect.soft(room.edge, at).toBeGreaterThanOrEqual(20)
    expect.soft(room.top, at).toBeGreaterThanOrEqual(0)
  }
})

test('the arrow draws itself again and again, and stands still for people who asked for less motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 })
  await page.goto(SITE)
  const moving = () => page.locator('.try').evaluate((arrow) => arrow.getAnimations({ subtree: true }).map((a) => a.effect!.getComputedTiming()).map(({ duration, iterations }) => [duration, iterations]))
  expect(await moving()).toEqual(Array(5).fill([3110, Infinity]))
  // Paused at a time, so each moment is the same on every computer: the line is drawn, the head is there, the tap is at its furthest.
  const at = (ms: number) =>
    page.locator('.try').evaluate((arrow, ms) => {
      for (const a of arrow.getAnimations({ subtree: true })) { a.pause(); a.currentTime = ms }
      const style = (part: string) => getComputedStyle(arrow.querySelector(part)!)
      return { line: parseFloat(style('.ln').strokeDashoffset), head: style('.hd').opacity, move: new DOMMatrix(style('g').transform).f }
    }, ms)
  expect(await at(0)).toMatchObject({ line: 1.04, head: '0', move: 0 })
  expect(await at(640)).toMatchObject({ line: 0, head: '1' })
  expect((await at(774)).move).toBeCloseTo(-8.6, 0)
  expect(await at(2000)).toMatchObject({ line: 0, head: '1', move: 0 })
  expect(await at(3000)).toMatchObject({ line: -1.04, head: '0' })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  expect(await moving()).toEqual([])
  expect(await page.locator('.try').evaluate((arrow) => [getComputedStyle(arrow.querySelector('.ln')!).strokeDashoffset, getComputedStyle(arrow.querySelector('.hd')!).opacity])).toEqual(['0px', '1'])
})

test('the arrow starts the level check, and it isn’t on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 })
  await page.goto(SITE)
  const arrow = button(page, 'Try the level check')
  await expect(arrow).toHaveCSS('user-select', 'none')
  await expect(arrow).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)')
  // On the line itself, where it meets the loop. The line has room around it in its own picture: Safari leaves specks of what moves outside.
  const line = (await page.locator('.try .ln').boundingBox())!
  const picture = (await page.locator('.try svg').boundingBox())!
  expect(Math.min(line.x - picture.x, line.y - picture.y, picture.x + picture.width - line.x - line.width)).toBeGreaterThanOrEqual(10)
  await page.mouse.click(line.x + line.width * 0.3, line.y + line.height * 0.45)
  await expect(page.getByRole('heading', { name: /Read the kanji/ })).toBeFocused()
  await expect(arrow).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 664 })
  await page.reload()
  await expect(arrow).toHaveCount(0)
})

// On phones too, the whole line under the headline says what this is. On phone screens under 560 px high it's the short
// line, so the sign-up, the notice of the new name and "Find your level" still fit the first screen.
for (const [width, height] of [[320, 568], [375, 553], [390, 664], [430, 739]] as const) {
  test(`at ${width} × ${height} the line under the headline is ${height < 560 ? 'the short one' : 'whole'}, and the sign-up fits`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    const h1 = page.locator('h1')
    await expect(h1).toHaveText('Japanese is hard. This makes it easier.')
    expect(await h1.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)))).toBe(2)
    const what = page.locator('.first .what')
    await expect(what).toHaveJSProperty('innerText', height < 560 ? 'An iOS and Android app' : 'An iOS and Android app for learning Japanese')
    for (const part of [h1, what, page.locator('.first .field').first(), page.locator('.first .join .btn').first(), page.locator('.first .renamed'), page.locator('.first .cue')])
      await expect(part).toBeInViewport({ ratio: 1 })
    const gap = await page.evaluate(() => document.querySelector('.first .cue')!.getBoundingClientRect().top - document.querySelector('.first .renamed')!.getBoundingClientRect().bottom)
    expect(gap, 'room between the notice and "Find your level"').toBeGreaterThanOrEqual(8)
    expect(await problems(page)).toEqual([])
  })
}

test('on a computer the headline and the heading at the end always have two lines', async ({ page }) => {
  for (const [width, height] of [[900, 700], [1024, 600], [1024, 768], [1280, 633], [1366, 768], [1440, 810], [1920, 1000]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    for (const heading of ['h1', '.last h2']) {
      const lines = await page.locator(heading).evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)))
      expect.soft(lines, `${heading} at ${width} × ${height}`).toBe(2)
    }
  }
})

// An iPhone Air held sideways gets the computer's layout, and an iPhone 16 the phone's.
for (const [width, height, notch, own] of [[912, 370, 68, 28], [852, 340, 59, 20]]) {
  test(`at ${width} × ${height} with a Dynamic Island nothing is under it, and without one the edges stay ${own}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    const edges = () =>
      page.evaluate(() => {
        const boxes = [...document.querySelectorAll('.brandbar .klogo, .lsn, h1, .field, .say, .screens img, .last h2, .last .field, .foots a')].map((el) => el.getBoundingClientRect())
        return { left: Math.min(...boxes.map((b) => b.left)), right: innerWidth - Math.max(...boxes.map((b) => b.right)), page: parseFloat(getComputedStyle(document.querySelector('.page')!).paddingLeft), sideways: document.documentElement.scrollWidth - innerWidth }
      })
    expect((await edges()).page).toBe(own)
    const device = await page.context().newCDPSession(page)
    await device.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: notch, right: notch, bottom: 20 } })
    const { left, right, sideways } = await edges()
    expect(left).toBeGreaterThanOrEqual(notch)
    expect(right).toBeGreaterThanOrEqual(notch)
    expect(sideways).toBeLessThanOrEqual(0)
    if (width >= 900) await expect(page.locator('.what'), 'on one line').toHaveJSProperty('offsetHeight', 32)
  })
}

test('headings break into even lines where the browser does it well', async ({ page }) => {
  await page.goto(SITE)
  for (const heading of ['h1', '.last h2', '.say h3']) await expect(page.locator(heading).first()).toHaveCSS('text-wrap-style', 'balance')
})

test('the frame around the level check never moves sideways, also when the browser looks for a tile at its edge', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 390 })
  await page.goto(SITE)
  await button(page, 'Find my level').click()
  const moved = await page.locator('.lsn').evaluate((frame) => {
    frame.querySelectorAll('.stone').forEach((tile) => tile.scrollIntoView({ inline: 'end', behavior: 'instant' }))
    return frame.scrollLeft
  })
  expect(moved).toBe(0)
})

test('on a laptop, the first sentence of step 2 takes three lines', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 })
  await page.goto(SITE)
  await button(page, 'Find my level').click()
  await button(page, 'Skip step 1').click()
  const rows = await page.locator('.lsn .blk').evaluateAll((pieces) => new Set(pieces.map((piece) => Math.round(piece.getBoundingClientRect().bottom / 10))).size)
  expect(rows).toBe(3)
})

test('turning a phone keeps the typed email and the answers', async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 739 })
  await page.goto(SITE)
  await page.getByLabel('Your email').first().fill('learner@example.com')
  await button(page, 'Skip step 1').click()
  const question = () => page.locator('.ltop, .lsn .blk').allTextContents()
  expect((await question()).length).toBeGreaterThan(3)
  const before = await question()
  await page.setViewportSize({ width: 932, height: 390 })
  await expect(page.getByLabel('Your email').first()).toHaveValue('learner@example.com')
  expect(await question()).toEqual(before)
  await page.setViewportSize({ width: 430, height: 739 })
  await expect(page.getByLabel('Your email').first()).toHaveValue('learner@example.com')
  expect(await question()).toEqual(before)
})

test('on a phone held sideways, Join waitlist under the result brings the email field into view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 568, height: 320 })
  await walk(page, async () => {})
  await page.locator('.quiz').getByRole('button', { name: 'Join waitlist' }).click()
  const field = page.getByLabel('Your email').first()
  await expect(field).toBeFocused()
  await expect(field).toBeInViewport({ ratio: 1 })
})

/** Which of Progress's pictures shows: its file's name, and how many of its pictures can be seen. */
const progressShows = (page: Page) =>
  page.evaluate(() => {
    const slides = [...document.querySelectorAll<HTMLImageElement>('.screens img.slide')]
    const seen = slides.filter((img) => getComputedStyle(img).opacity === '1')
    const name = (img: HTMLImageElement) => img.src.split('/').pop()!.replace(/-[\w-]{8}\.webp$|\.webp$/, '')
    return { file: seen.map(name).join(' '), seen: seen.length, sharp: slides.every((img) => !img.complete || img.naturalWidth === 750), current: name(slides.find((img) => !img.classList.contains('off'))!) }
  })

test('Progress shows its screen, then the kana, words, verb forms and grammar walls, about 2 s each, and stops off screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(SITE)
  await page.locator('.toc').getByRole('button', { name: 'Progress' }).click()
  await expect(page.locator('.say.on h3')).toHaveText('See what you’ve learned')
  await expect.poll(() => progressShows(page)).toMatchObject({ file: 'progress', seen: 1, sharp: true })
  const order: string[] = []
  const started = Date.now()
  while (order.length < 6 && Date.now() - started < 16000) {
    const { file, seen } = await progressShows(page)
    if (seen === 1 && order.at(-1) !== file) order.push(file)
    await page.waitForTimeout(100)
  }
  expect(order).toEqual(['progress', 'wall-kana', 'wall-words', 'wall-verbs', 'wall-grammar', 'progress'])
  expect(Date.now() - started).toBeGreaterThan(9000)
  // Off screen, it waits.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  const before = (await progressShows(page)).current
  await page.waitForTimeout(4500)
  expect((await progressShows(page)).current).toBe(before)
  expect((await progressShows(page)).sharp).toBe(true)
})

test('with less motion, Progress stays on its screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(SITE)
  await page.locator('.toc').getByRole('button', { name: 'Progress' }).click()
  await page.waitForTimeout(5000)
  expect(await progressShows(page)).toMatchObject({ file: 'progress', seen: 1, sharp: true, current: 'progress' })
})

test('in a low window, where the features follow each other, Progress shows one picture at a time and changes them', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto(SITE)
  const first = page.locator('.screens img.slide').first()
  await first.scrollIntoViewIfNeeded()
  await expect.poll(() => progressShows(page)).toMatchObject({ seen: 1 })
  const was = (await progressShows(page)).file
  await expect.poll(() => progressShows(page).then((p) => p.file), { timeout: 5000 }).not.toBe(was)
  expect((await progressShows(page)).seen).toBe(1)
  // Off screen, it waits.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(first).not.toBeInViewport()
  const before = (await progressShows(page)).current
  await page.waitForTimeout(4500)
  expect((await progressShows(page)).current).toBe(before)
})

for (const [width, height] of [[1440, 900], [1280, 633], [1024, 600], [2560, 1440]] as const) {
  test(`at ${width} × ${height} a click anywhere on the phone's start screen starts the level check, and there's no Not now`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    const screenPart = page.locator('.quiz .lsn')
    const started = () => expect(page.getByText('Step 1 of 3')).toBeVisible()
    for (const [part, click] of [
      ['a stone', () => page.locator('.stair .stone').nth(2).click()],
      ['the title', () => page.locator('.ask1 .qt').click()],
      // Between the words and the button.
      ['an empty part', async () => {
        const at = await page.evaluate(() => {
          const lsn = document.querySelector('.quiz .lsn')!.getBoundingClientRect()
          const words = document.querySelector('.ask1 .get')!.getBoundingClientRect(), button = document.querySelector('.ask1 .btn')!.getBoundingClientRect()
          return { x: lsn.left + 24, y: (words.bottom + button.top) / 2 }
        })
        expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)!.matches('.ask1, .two, .lsn'), at)).toBe(true)
        await page.mouse.click(at.x, at.y)
      }],
    ] as const) {
      await page.goto(SITE)
      await expect(page.getByRole('button', { name: 'Not now' })).toHaveCount(0)
      expect.soft(await screenPart.evaluate((el) => getComputedStyle(el).cursor), part).toBe('pointer')
      await click()
      await started()
      expect.soft(await screenPart.evaluate((el) => getComputedStyle(el).cursor), `${part}, after`).not.toBe('pointer')
    }
  })
}

test('on the start screen, the keyboard reaches "Find my level" once and starts the check with it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(SITE)
  const stops: string[] = []
  for (let n = 0; n < 12; n++) {
    await page.keyboard.press('Tab')
    stops.push(await page.evaluate(() => (document.activeElement!.closest('.quiz') ? document.activeElement!.textContent || document.activeElement!.className : '')))
  }
  expect(stops.filter(Boolean)).toEqual(['Find my level'])
  await button(page, 'Find my level').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Step 1 of 3')).toBeVisible()
})

test('a phone opens at the first question, with no start screen and no Not now', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  await expect(page.getByText('Step 1 of 3')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Find my level' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Not now' })).toHaveCount(0)
})

// Phones don't show the tiles.
for (const [width, height] of [[2560, 1440], [1440, 900], [1280, 633], [1024, 600]] as const) {
  test(`at ${width} × ${height} the text of every tile in What's in the app stays inside its tile, きゃ on one line`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    const tiles = await page.locator('.features .marks .pt').evaluateAll((all) =>
      all.map((tile) => {
        const box = tile.getBoundingClientRect()
        // Each letter outside the readings: where it is, and which line it's on.
        const letters: DOMRect[] = []
        const walker = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.parentElement!.closest('rt')) continue
          for (let i = 0; i < node.textContent!.length; i++) {
            const range = document.createRange()
            range.setStart(node, i)
            range.setEnd(node, i + 1)
            const r = range.getBoundingClientRect()
            if (r.width > 0) letters.push(r)
          }
        }
        const middles = letters.map((r) => (r.top + r.bottom) / 2)
        const lines = middles.filter((m, i) => middles.slice(0, i).every((other) => Math.abs(other - m) > 6)).length
        const out = Math.max(0, ...letters.map((r) => Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom)))
        return { text: tile.textContent, out: Math.round(out * 10) / 10, lines }
      }),
    )
    expect(tiles.length).toBeGreaterThan(15)
    for (const tile of tiles) expect.soft(tile, tile.text!).toMatchObject({ out: 0, lines: 1 })
    expect(tiles.find((tile) => tile.text === 'きゃ')).toBeTruthy()
  })
}

test('with text twice as large, a word still fits its tile', async ({ page }) => {
  await page.goto(SITE)
  await page.addStyleTag({ content: '.stone .pt.w { font-size: calc(var(--wk) * 2) !important }' })
  await button(page, 'Find my level').click()
  expect((await problems(page)).filter((problem) => problem.startsWith('wider'))).toEqual([])
})

test('Credits links to the licenses of the software the site uses', async ({ page }) => {
  await page.goto(`${SITE}/credits/`)
  await expect(page.getByText('Software licenses: the open-source software this website uses.')).toBeVisible()
  const href = await page.getByRole('link', { name: 'Software licenses' }).getAttribute('href')
  const text = await (await page.request.get(SITE + href)).text()
  expect(text).toContain('Each one’s license and copyright notice follows.')
  expect(text).toMatch(/react-dom [\d.]+\nLicense: MIT\n/)
})

test('on a phone, Safari’s bars turn dark with the features, and back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(SITE)
  // Safari keeps the first colour it read from an element, so the dark strips are elements of their own.
  const bars = () =>
    page.evaluate(() => {
      const shown = [...document.querySelectorAll<HTMLElement>('.bar')].filter((bar) => bar.offsetHeight)
      const at = (edge: (box: DOMRect) => boolean) => shown.filter((bar) => edge(bar.getBoundingClientRect())).map((bar) => getComputedStyle(bar).backgroundColor)
      return { top: at((box) => box.top === 0), bottom: at((box) => box.bottom === innerHeight), theme: document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content }
    })
  const light = { top: ['rgb(174, 224, 255)'], bottom: ['rgb(253, 253, 255)'], theme: '#aee0ff' }
  expect(await bars()).toEqual(light)
  await button(page, 'What’s in the app').click()
  await expect.poll(bars).toEqual({ top: ['rgb(7, 10, 36)'], bottom: ['rgb(106, 76, 142)'], theme: '#070a24' })
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect.poll(bars).toEqual(light)
})

test('behind the features the page’s own sky is dark too, and light again before and after them', async ({ page }) => {
  // Safari on iOS 18 can show the sky behind the features for a moment after a tap on a name.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [[375, 553], [1920, 1000]]) {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    const sky = () => page.evaluate(() => getComputedStyle(document.querySelector('.home')!, '::before').backgroundImage.includes('rgb(7, 10, 36)'))
    const go = (selector: string, n = 0) => page.locator(selector).nth(n).evaluate((part) => scrollTo({ top: part.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
    expect(await sky()).toBe(false)
    for (const n of [0, 4, 8]) {
      await go('[data-step]', n)
      await expect.poll(sky, { message: `feature ${n + 1}` }).toBe(true)
    }
    // It never shows beside the features.
    expect(await page.evaluate(() => { const show = document.querySelector('.show')!, box = show.getBoundingClientRect(), dark = getComputedStyle(show, '::before'); return [box.top, box.height === innerHeight, parseFloat(dark.width) >= document.documentElement.clientWidth] })).toEqual([0, true, true])
    await go('.last')
    await expect.poll(sky).toBe(false)
    await go('[data-step]', 8)
    await expect.poll(sky).toBe(true)
    await go('.first')
    await expect.poll(sky).toBe(false)
  }
})

test('on a phone, Safari can take the sky’s two colours for its own bars', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  for (const path of ['/', '/privacy/', '/terms/', '/id/terms/', '/support/', '/credits/']) {
    await page.goto(SITE + path)
    // Safari reads the top bar's colour from a fixed element, and only from a real one, not from ::before.
    const bar = page.locator('body > .bar')
    await expect(bar).toHaveCSS('position', 'fixed')
    await expect(bar).toHaveCSS('background-color', 'rgb(174, 224, 255)')
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(253, 253, 255)')
  }
})

test('the pages are light, also on a device in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  for (const path of ['/', '/privacy/', '/terms/', '/id/terms/', '/support/', '/credits/']) {
    await page.goto(SITE + path)
    await expect(page.locator('html')).toHaveClass('sky day')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light')
  }
})

test('no cookies, nothing saved on the device, and nothing from another site (the Privacy page says so)', async ({ page, context }) => {
  const elsewhere: string[] = []
  page.on('request', (r) => void (r.url().startsWith(SITE) || elsewhere.push(r.url())))
  await endpoint(page)
  for (const path of ['/privacy/', '/terms/', '/id/terms/', '/support/', '/credits/', '/']) await page.goto(SITE + path)
  await field(page).fill('learner@example.com')
  await field(page).press('Enter')
  await page.locator('.first').getByRole('radio', { name: 'Android' }).click()
  await button(page, 'Send my answer').first().click()
  await expect(page.getByRole('heading', { name: THANKS }).first()).toBeVisible()
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
  expect(elsewhere).toEqual([])
})

test('the image for shared links is on the site, at the address and in the size the tags say', async ({ page }) => {
  await page.goto(SITE)
  const tag = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute('content')
  const address = new URL((await tag('image'))!)
  expect(address.origin).toBe('https://nobimichi.com')
  const answer = await page.request.get(SITE + address.pathname)
  expect(answer.status()).toBe(200)
  expect(answer.headers()['content-type']).toBe(await tag('image:type'))
  const size = await page.evaluate(async (src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    return [image.naturalWidth, image.naturalHeight].map(String)
  }, address.pathname)
  expect(size).toEqual([await tag('image:width'), await tag('image:height')])
})

// For the first weeks after the rename: a notice under the first sign-up, out of the flow, so nothing on the page moves.
for (const [width, height, phone, meaning] of [
  [320, 568, true, false],
  [375, 553, true, false],
  [390, 664, true, false],
  [430, 800, true, false],
  [900, 600, false, false],
  [1280, 600, false, false],
  [1440, 780, false, true],
  [1920, 1080, false, true],
] as const) {
  test(`at ${width} × ${height} the notice of the new name is under the sign-up, in view, and clear of everything`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    await page.evaluate(() => document.fonts.ready)
    const notice = page.locator('.first .renamed')
    await expect(notice).toBeInViewport({ ratio: 1 })
    await expect(notice.locator('.nm')).toBeVisible({ visible: meaning })
    const room = await page.evaluate((phone) => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      const notice = box('.first .renamed'), join = box('.first .join'), next = box(phone ? '.first .cue' : '.first .toc, .first .cue')
      return { above: Math.round(notice.top - join.bottom), below: Math.round(next.top - notice.bottom), words: Math.round(box('.first .words').bottom - join.bottom) }
    }, phone)
    expect(room.above).toBe(16)
    expect(room.below, 'room before what comes next').toBeGreaterThanOrEqual(8)
    expect(room.words, 'it takes no room of its own').toBe(0)
    expect(await problems(page)).toEqual([])
  })
}

test('the notice of the new name steps aside for a message, and after they join', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await endpoint(page, 502, 200)
  await page.goto(SITE)
  const notice = page.locator('.first .renamed')
  await field(page).fill('learner@example.com')
  await field(page).press('Enter')
  await expect(page.locator('.first').getByRole('status').first()).toContainText('didn’t get your email address')
  await expect(notice).toBeHidden()
  await field(page).press('Enter')
  await expect(page.locator('.first .ask2')).toBeFocused()
  await expect(notice).toBeHidden()
})

test('the notice of the new name isn’t there on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto(SITE)
  await expect(page.locator('.first .renamed')).toBeHidden()
})

// The Nobimichi logo at the Brand Designer's size: 17.6 px stones, 195.9 × 42.5 px, with no zoom, from the smallest phone up.
// Narrower is a phone at 200% zoom: there it's as large as fits at 160 px (0.69), which is still larger on the screen than at 100%.
for (const [width, height] of [[160, 284], [279, 560], [320, 568], [390, 664], [900, 600], [1440, 780]] as const) {
  test(`at ${width} × ${height} the logo in the top bar is the Brand Designer's size, whole, and in its place`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(SITE)
    const logo = page.locator('.brandbar .klogo')
    await expect(logo).toBeInViewport({ ratio: 1 })
    const at = await logo.evaluate((el) => {
      const box = el.getBoundingClientRect(), bar = el.closest('.brandbar')!.getBoundingClientRect()
      return { width: box.width, height: box.height, middle: box.left + box.width / 2, left: box.left - bar.left, high: box.top + box.height / 2 - bar.top, bar: bar.height }
    })
    const size = width < 280 ? 0.69 : 1
    expect(at.width).toBeCloseTo(195.95 * size, 0)
    expect(at.height).toBeCloseTo(42.5 * size, 0)
    if (width < 900) expect(at.middle).toBeCloseTo(width / 2, 0)
    else expect(at.left).toBeCloseTo(0, 0)
    if (width >= 900) expect(at.high).toBeCloseTo(at.bar / 2, 0)
  })
}

test('on Privacy, Terms and Credits the logo fits a phone at 200% zoom', async ({ page }) => {
  await page.setViewportSize({ width: 160, height: 284 })
  for (const path of ['/privacy/', '/terms/', '/id/terms/', '/support/', '/credits/']) {
    await page.goto(`${SITE}${path}`)
    await expect(page.locator('.homelink .klogo'), path).toBeInViewport({ ratio: 1 })
  }
})

test('the Privacy page has the logo at the same size', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto(`${SITE}/privacy/`)
  const box = (await page.locator('.homelink .klogo').boundingBox())!
  expect(box.width).toBeCloseTo(195.95, 0)
  expect(box.height).toBeCloseTo(42.5, 0)
})

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP4A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 357.0.0.25.101'

for (const [device, userAgent, width, height, own, choose] of [
  ['an iPhone', IPHONE, 390, 664, 'iPhone', null],
  ['an iPhone, for someone with Android', IPHONE, 390, 664, 'iPhone', 'Android'],
  ['an Android phone', ANDROID, 412, 732, 'Android', null],
  ['a small iPhone', IPHONE, 320, 568, 'iPhone', null],
  ['a small iPhone, for someone with Android', IPHONE, 320, 568, 'iPhone', 'Android'],
  ['a MacBook', undefined, 1440, 780, null, 'Android'],
  ['a narrow window', undefined, 960, 700, null, 'iPhone'],
  ['the narrowest window for the computer’s layout', undefined, 900, 600, null, 'Android'],
] as const) {
  test.describe(`the sign-up on ${device}`, () => {
    test.use({ viewport: { width, height }, ...(userAgent ? { userAgent } : {}) })
    for (const place of ['first', 'last'] as const) {
      test(`saves the email, then asks for the phone at the same place (${place} form)`, async ({ page }) => {
        const sent = await endpoint(page)
        await page.goto(SITE)
        const part = page.locator(`.${place}`)
        await part.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
        const at = () =>
          part.evaluate((el) => {
            const box = (selector: string) => {
              const found = [...el.querySelectorAll(selector)].find((x) => getComputedStyle(x).visibility === 'visible')
              if (!found) return null
              const { top, bottom } = found.getBoundingClientRect()
              return [Math.round(top), Math.round(bottom)]
            }
            return { scroll: Math.round(scrollY), page: document.documentElement.scrollHeight, title: box('h1, h2'), field: box('.field') ?? box('.answers2'), button: box('.join .btn') }
          })
        const before = await at()
        await part.getByLabel('Your email').fill('learner@example.com')
        await part.locator('.step1 .btn').click()
        await expect(part.locator('.ask2')).toBeFocused()
        await expect(part.locator('.ask2')).toHaveText('You’re on the waitlist. One last question:Which phone do you use?')
        expect(sent).toEqual([{ email: 'learner@example.com', website: '' }])
        await page.waitForTimeout(900)
        const asked = await at()
        // Two lines take the place of two lines, so the rest of the page doesn't move.
        expect({ ...asked, field: null, button: null }).toEqual({ ...before, field: null, button: null })
        if (width < 900) expect([asked.field, asked.button]).toEqual([before.field, before.button])
        expect(await problems(page)).toEqual([])
        const chosen = part.getByRole('radio', { checked: true })
        // The check on either phone stays clear of its word, and the words don't move when they choose.
        const words = () =>
          part.locator('.answer').evaluateAll((all) =>
            all.map((el) => {
              const range = document.createRange()
              range.selectNodeContents(el.firstChild!)
              return { left: Math.round(range.getBoundingClientRect().left), gap: el.querySelector('.check') ? el.querySelector('.check')!.getBoundingClientRect().left - range.getBoundingClientRect().right : 99 }
            }),
          )
        if (own) for (const { gap } of await words()) expect(gap).toBeGreaterThanOrEqual(3)
        if (own) await expect(chosen).toHaveText(own)
        else await expect(chosen).toHaveCount(0)

        if (!own) {
          await part.getByRole('button', { name: 'Send my answer' }).click()
          const note = part.getByText('Choose iPhone or Android.')
          await expect(note).toBeInViewport({ ratio: 1 })
          expect(await problems(page)).toEqual([])
          expect(sent).toHaveLength(1)
        }
        if (choose) {
          const still = (await words()).map(({ left }) => left)
          await part.getByRole('radio', { name: choose }).click()
          await page.waitForTimeout(700)
          const now = await words()
          now.forEach(({ left, gap }, n) => {
            expect(Math.abs(left - still[n])).toBeLessThanOrEqual(1)
            expect(gap).toBeGreaterThanOrEqual(3)
          })
        }
        await part.getByRole('button', { name: 'Send my answer' }).click()
        await expect(part.locator('.joined')).toBeFocused()
        await page.waitForTimeout(600)
        const phone = choose ?? own
        await expect(part.locator('.joined')).toContainText(phone === 'Android' ? 'The iPhone app comes first.' : 'when the beta is ready for you')
        expect(sent.slice(1)).toEqual([{ email: 'learner@example.com', phone: phone!.toLowerCase(), pass: 'p.1' }])
        expect((await at()).page, 'the page keeps its height').toBe(before.page)
        expect(await problems(page)).toEqual([])
      })
    }
  })
}

test('closing the page before the answer sends nothing more, and the next visit starts with the email', async ({ page }) => {
  const sent = await endpoint(page)
  await page.goto(SITE)
  await field(page).fill('learner@example.com')
  await field(page).press('Enter')
  await expect(page.locator('.first .ask2')).toBeFocused()
  await page.reload()
  await expect(field(page)).toBeVisible()
  await expect(field(page)).toHaveValue('')
  expect(sent).toEqual([{ email: 'learner@example.com', website: '' }])
})

// An iPhone in Instagram's or X's browser. Chrome here has no keyboard, so a stand-in for the visual viewport shrinks by
// the keyboard's height when asked, as iOS's does.
test.describe('on an iPhone, the keyboard', () => {
  test.use({ userAgent: IPHONE, viewport: { width: 390, height: 664 }, hasTouch: true })
  const KEYBOARD = 336
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/subscribe', (route) => route.abort())
    await page.addInitScript(() => {
      const view = Object.assign(new EventTarget(), { offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, width: innerWidth, height: innerHeight, scale: 1, onresize: null, onscroll: null, onscrollend: null })
      Object.defineProperty(window, 'visualViewport', { get: () => view })
      Object.assign(window, {
        keyboard: (height: number) => {
          view.height = innerHeight - height
          view.dispatchEvent(new Event('resize'))
        },
      })
    })
  })
  const typing = (page: Page) => page.evaluate(() => document.activeElement?.tagName === 'INPUT')

  test('never opens by itself: not when the page opens, scrolls or runs the level check', async ({ page }) => {
    await page.goto(SITE)
    await page.waitForTimeout(800)
    expect(await typing(page)).toBe(false)
    for (const part of ['.second', '.features', '.last', '.first']) {
      await page.locator(part).evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
      await page.waitForTimeout(400)
      expect(await typing(page), part).toBe(false)
    }
    await page.locator('.second').evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
    for (const name of ['Skip step 1', 'Skip step 2', 'Not yet', 'Next']) {
      await button(page, name).tap()
      expect(await typing(page), name).toBe(false)
    }
    await expect(page.getByText('In the app, your lessons start at your level.')).toBeVisible()
    await page.waitForTimeout(800)
    expect(await typing(page)).toBe(false)
    // Only this button puts them in the field, on purpose.
    await page.locator('.quiz').getByRole('button', { name: 'Join waitlist' }).tap()
    expect(await typing(page)).toBe(true)
  })

  test('lets iOS lift the page to the field, and moves it no further when the field is already above the keyboard', async ({ page }) => {
    await page.goto(SITE)
    await page.waitForTimeout(300)
    const field = page.locator('.first').getByLabel('Your email')
    await field.tap()
    // iOS lifts the page as the keyboard comes, before it says how tall the keyboard is.
    const lifted = await field.evaluate((el, keyboard) => {
      const to = scrollY + Math.round(el.closest('form')!.getBoundingClientRect().bottom - (innerHeight - keyboard) + 24)
      scrollTo({ top: to, behavior: 'instant' })
      return to
    }, KEYBOARD)
    expect(lifted).toBeGreaterThan(0)
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => scrollY), 'the page stays where iOS put it').toBe(lifted)
    await page.evaluate((height) => (window as unknown as { keyboard: (h: number) => void }).keyboard(height), KEYBOARD)
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => scrollY), 'and nothing moves it again').toBe(lifted)
  })

  for (const place of ['first', 'last'] as const) {
    test(`leaves the email field, its button and the line above them in view when they tap the field (${place} form)`, async ({ page }) => {
      await page.goto(SITE)
      const part = page.locator(`.${place}`)
      await part.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
      await page.waitForTimeout(300)
      const field = part.getByLabel('Your email')
      await field.tap()
      await page.evaluate((height) => (window as unknown as { keyboard: (h: number) => void }).keyboard(height), KEYBOARD)
      await page.waitForTimeout(300)
      await expect(field).toBeFocused()
      const seen = await part.evaluate((el) => {
        const view = visualViewport!
        const box = (selector: string) => el.querySelector(selector)?.getBoundingClientRect()
        const field = box('.field')!, button = box('form .btn')!, line = box('.mails') ?? field
        return { top: Math.round(line.top - view.offsetTop), under: Math.round(view.offsetTop + view.height - Math.max(field.bottom, button.bottom)) }
      })
      expect(seen.top, 'the line above the field is under the top of the screen').toBeGreaterThanOrEqual(0)
      expect(seen.under, 'the field and its button are above the keyboard').toBeGreaterThanOrEqual(8)
      // Typing still works, a tap on the button with the keyboard up lands, and the page snaps to its parts again once
      // the keyboard has gone.
      await page.keyboard.type('learner@example.com')
      await expect(field).toHaveValue('learner@example.com')
      await part.locator('form .btn').tap()
      await expect(part.getByRole('status')).toContainText('Check your internet')
      await page.evaluate(() => (window as unknown as { keyboard: (h: number) => void }).keyboard(0))
      await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'y mandatory')
      expect(await page.evaluate(() => document.body.style.paddingBottom)).toBe('')
    })

    test(`leaves the question about the phone in view while it closes, and the page doesn’t jump (${place} form)`, async ({ page }) => {
      await endpoint(page)
      await page.goto(SITE)
      const part = page.locator(`.${place}`)
      await part.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }))
      await page.waitForTimeout(300)
      const start = await page.evaluate(() => Math.round(scrollY))
      const keyboard = (height: number) => page.evaluate((h) => (window as unknown as { keyboard: (h: number) => void }).keyboard(h), height)
      await part.getByLabel('Your email').tap()
      await keyboard(KEYBOARD)
      await page.keyboard.type('learner@example.com')
      await page.waitForTimeout(300)
      const lifted = await page.evaluate(() => Math.round(scrollY))
      await part.locator('.step1 .btn').tap()
      await expect(part.locator('.ask2')).toBeFocused()
      await page.waitForTimeout(800)
      // The keyboard is still closing: nothing has moved, and all of the question is above it.
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(lifted)
      const room = await part.evaluate((el) => {
        const box = (selector: string) => el.querySelector(selector)!.getBoundingClientRect()
        return { top: Math.round(box('.ask2').top), under: Math.round(visualViewport!.height - box('.step2 .btn').bottom) }
      })
      expect(room.top).toBeGreaterThanOrEqual(0)
      expect(room.under).toBeGreaterThanOrEqual(8)
      expect(await typing(page), 'nothing opens the keyboard again').toBe(false)
      // It has closed: the page snaps to its parts again, at the part they were in.
      await keyboard(0)
      await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'y mandatory')
      expect(await page.evaluate(() => document.body.style.paddingBottom)).toBe('')
      await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(start)
      await part.getByRole('radio', { name: 'Android' }).tap()
      await part.getByRole('button', { name: 'Send my answer' }).tap()
      await expect(part.locator('.joined')).toBeFocused()
      expect(await typing(page)).toBe(false)
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(start)
    })
  }
})

// Every address that people or the apps use today (Dec 27: the posts, the invite email, the apps' links, the link previews,
// getkomichi.com and the other addresses, which lead to the same path here) is a page or file of the site, so none of them
// depended on unknown addresses going to the home page. The endpoints answer before any page (site/src/index.test.ts).
test('every address in use today opens its own page or file, never the not-found page', async ({ page, request }) => {
  const pages: [string, string][] = [
    ['/', 'Nobimichi: an iOS and Android app for learning Japanese'],
    ['/?ref=x', 'Nobimichi: an iOS and Android app for learning Japanese'],
    ['/privacy/', 'Privacy: Nobimichi'],
    ['/credits/', 'Credits: Nobimichi'],
    ['/terms/', 'Terms of use: Nobimichi'],
    ['/id/terms/', 'Ketentuan penggunaan: Nobimichi'],
    ['/support/', 'Support: Nobimichi'],
  ]
  for (const [path, title] of pages) {
    const res = await page.goto(SITE + path)
    expect(res!.status(), path).toBe(200)
    await expect(page, path).toHaveTitle(title)
  }
  for (const [path, type] of [['/link-preview.png', 'image/png'], ['/link-preview-2.png', 'image/png'], ['/icons/icon-192.png', 'image/png'], ['/icons/apple-touch-icon.png', 'image/png']]) {
    const res = await request.get(SITE + path)
    expect(res.status(), path).toBe(200)
    expect(res.headers()['content-type'], path).toContain(type)
  }
})

test('the not-found page loads its look from the root, so it works at any address', async ({ page }) => {
  await page.goto(`${SITE}/404.html`)
  await expect(page).toHaveTitle('Page not found: Nobimichi')
  // The logo link's space below comes from the site's stylesheet: without the stylesheet it has none.
  await expect(page.locator('.homelink')).toHaveCSS('margin-bottom', '20px')
  const loaded = await page.evaluate(() => [...document.querySelectorAll('link[href], script[src]')].map((e) => e.getAttribute('href') ?? e.getAttribute('src')))
  expect(loaded.filter((url) => url && !url.startsWith('/') && !url.startsWith('https://'))).toEqual([])
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
})
