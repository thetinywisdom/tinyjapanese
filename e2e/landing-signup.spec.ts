import { expect, test, type Page } from '@playwright/test'

const SITE = 'http://localhost:4174/'

async function joinAtTheEnd(page: Page) {
  const join = page.locator('#join')
  await join.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await join.getByRole('button', { name: 'Join the list' }).click()
}

test('one tap sends the sign-up, then an optional question saves the level for the same email', async ({ page }) => {
  let sent: unknown
  let level: unknown = null
  await page.route('**/api/subscribe', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.route('**/api/level', async (route) => {
    level = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await joinAtTheEnd(page)
  const join = page.locator('#join')
  await expect(join.getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', source: 'join' })
  const group = join.getByRole('group', { name: 'How much Japanese do you know now?' })
  await expect(join.getByText('Optional. You can skip it.')).toBeVisible()
  const send = join.getByRole('button', { name: 'Send my answer' })
  await expect(send).toHaveAttribute('aria-disabled', 'true')
  // It stays focusable while nothing is chosen, and does nothing.
  await send.dispatchEvent('click')
  expect(level).toBeNull()
  await group.getByRole('button', { name: 'Advanced, about N2 to N1' }).click()
  await expect(group.getByRole('button', { name: 'Advanced, about N2 to N1' })).toHaveAttribute('aria-pressed', 'true')
  await expect(send).toHaveAttribute('aria-disabled', 'false')
  await send.click()
  await expect(join.getByText('Thanks. I’ve saved your answer.')).toBeFocused()
  await expect(group).toHaveCount(0)
  expect(level).toEqual({ email: 'learner@example.com', level: 4 })
  // Only the form that was used asks.
  await expect(page.locator('#invite').getByText('How much Japanese do you know now?')).toHaveCount(0)
})

test('a level answer that doesn’t send says so, and can be tried again', async ({ page }) => {
  let ok = false
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { ok: true } }))
  await page.route('**/api/level', (route) => route.fulfill({ status: ok ? 200 : 502, json: { ok } }))
  await page.goto(SITE)
  await joinAtTheEnd(page)
  const join = page.locator('#join')
  await join.getByRole('button', { name: 'I can read kana' }).click()
  await join.getByRole('button', { name: 'Send my answer' }).click()
  await expect(join.getByRole('alert')).toHaveText('That didn’t send. Try again in a moment.')
  ok = true
  await join.getByRole('button', { name: 'Send my answer' }).click()
  await expect(join.getByText('Thanks. I’ve saved your answer.')).toBeVisible()
})

test('a sign-up that doesn’t send says so, and can be tried again', async ({ page }) => {
  let ok = false
  await page.route('**/api/subscribe', (route) => route.fulfill({ status: ok ? 200 : 502, json: { ok } }))
  await page.goto(SITE)
  await joinAtTheEnd(page)
  const finish = page.locator('#join').getByRole('button', { name: 'Join the list' })
  await expect(page.locator('#join').getByRole('alert')).toBeVisible()
  await expect(page.getByText(/You.re on the list/)).toHaveCount(0)
  ok = true
  await finish.click()
  await expect(page.locator('#join').getByText(/You.re on the list/)).toBeVisible()
})

test('the copy of the page inside the app’s build has no endpoint, and never claims a sign-up', async ({ page }) => {
  await page.goto('landing/')
  await joinAtTheEnd(page)
  await expect(page.locator('#join').getByRole('alert')).toBeVisible()
  await expect(page.getByText(/You.re on the list/)).toHaveCount(0)
})

async function checkToN5(page: Page) {
  const check = page.locator('#chk13')
  await check.getByRole('button', { name: /^a$/ }).click()
  await check.getByRole('button', { name: /^ka$/ }).click()
  await check.getByRole('button', { name: /^まいあさ/ }).click()
  await expect(check.getByRole('heading', { name: 'You’d start with N5 kanji.' })).toBeVisible()
}

test('the level check’s result signs you up with the level it found', async ({ page }) => {
  let sent: unknown
  await page.route('**/api/subscribe', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await checkToN5(page)
  const check = page.locator('#chk13')
  await check.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await check.getByRole('button', { name: 'Join the list' }).click()
  await expect(check.getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 1, source: 'check' })
  // The check already found the level, so nobody is asked again.
  await expect(page.getByText('How much Japanese do you know now?')).toHaveCount(0)
})

test('once the level check has a result, the price card’s form steps aside; the last form sends the level it found and doesn’t ask', async ({
  page,
}) => {
  let sent: unknown
  await page.route('**/api/subscribe', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await page.locator('#chk13').getByRole('button', { name: 'I can’t read kana yet' }).click()
  await expect(page.getByRole('heading', { name: 'You’d start with hiragana, the first kana.' })).toBeVisible()
  await expect(page.locator('#emh11')).toBeHidden()
  await page.locator('#emf11').fill('learner@example.com')
  await page.locator('#join').getByRole('button', { name: 'Join the list' }).click()
  await expect(page.locator('#join').getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 0, source: 'join' })
  await expect(page.getByText('How much Japanese do you know now?')).toHaveCount(0)
})

test('errors show under the field in words, not red', async ({ page }) => {
  await page.goto(SITE)
  await page.locator('#join').getByRole('button', { name: 'Join the list' }).click()
  await expect(page.locator('#join').getByText('Add an email I can write to.')).toBeVisible()
  await expect(page.locator('#emf11')).toHaveAttribute('aria-invalid', 'true')
})

test('no dot after the @ gets its own line, and a mistyped mail service gets a “Did you mean” on leaving the field', async ({ page }) => {
  let sent: unknown = null
  await page.route('**/api/subscribe', (route) => {
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  const join = page.locator('#join')
  const field = page.locator('#emf11')
  await field.fill('learner@gmail')
  await join.getByRole('button', { name: 'Join the list' }).click()
  await expect(join.getByText('Check the part after the\u00a0@, like gmail.com.')).toBeVisible()
  expect(sent).toBeNull()
  await field.fill('learner@gmial.com')
  await expect(join.getByText('Did you mean')).toHaveCount(0)
  await field.blur()
  await expect(join.getByText('Did you mean')).toBeVisible()
  await expect(field).toHaveAttribute('aria-describedby', 'emtf14')
  await join.getByRole('button', { name: 'learner@gmail.com' }).click()
  await expect(field).toHaveValue('learner@gmail.com')
  await expect(join.getByText('Did you mean')).toHaveCount(0)
  await join.getByRole('button', { name: 'Join the list' }).click()
  await expect(join.getByText('You’re on the list', { exact: true })).toBeVisible()
  expect(sent).toEqual({ email: 'learner@gmail.com', source: 'join' })
})

test('“Did you mean” never blocks: the address goes as typed, and the hint goes once it’s fixed', async ({ page }) => {
  let sent: unknown = null
  await page.route('**/api/subscribe', (route) => {
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await page.locator('#chk13').getByRole('button', { name: 'I can’t read kana yet' }).click()
  const check = page.locator('#chk13')
  await expect(check.getByText('Join the list, and I’ll email you when Komichi opens.')).toBeVisible()
  const field = check.getByRole('textbox', { name: 'Your email' })
  await field.fill('learner@hotmial.com')
  await field.blur()
  await expect(check.getByText('Did you mean')).toBeVisible()
  await field.fill('learner@hotmail.co')
  await field.fill('learner@hotmail.com')
  await expect(check.getByText('Did you mean')).toBeHidden()
  await field.fill('learner@hotmial.com')
  await check.getByRole('button', { name: 'Join the list' }).click()
  await expect(check.getByText('You’re on the list', { exact: true })).toBeVisible()
  await expect(check.getByText('I’ll email you when Komichi opens.', { exact: true })).toBeVisible()
  await expect(check.getByText('Join the list, and I’ll email you when Komichi opens.')).toBeHidden()
  expect(sent).toEqual({ email: 'learner@hotmial.com', level: 0, source: 'check' })
})

test('the price card has its own sign-up, on one row on a wide screen; joining there shows the done state in every form', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  let sent: unknown = null
  await page.route('**/api/subscribe', (route) => {
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  const price = page.locator('#invite')
  const field = page.locator('#emh11')
  await expect(field).toBeVisible()
  const f = (await field.boundingBox())!
  const b = (await price.getByRole('button', { name: 'Join the list' }).boundingBox())!
  expect(Math.abs(f.y - b.y)).toBeLessThan(2)
  expect(f.y + f.height).toBeLessThanOrEqual(800)
  await field.fill('learner@example.com')
  await price.getByRole('button', { name: 'Join the list' }).click()
  await expect(price.getByText('You’re on the list', { exact: true })).toBeVisible()
  await expect(page.locator('#join').getByText('You’re on the list', { exact: true })).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', source: 'price' })
  await expect(price.getByRole('group', { name: 'How much Japanese do you know now?' })).toBeVisible()
  await expect(page.locator('#join').getByText('How much Japanese do you know now?')).toHaveCount(0)
})

test('the page sets no cookies, before or after a sign-up (the Privacy page says so)', async ({ page, context }) => {
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { ok: true } }))
  await page.goto(SITE)
  expect(await context.cookies()).toEqual([])
  const join = page.locator('#join')
  await join.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await join.getByRole('button', { name: 'Join the list' }).click()
  await expect(join.getByText(/You.re on the list/)).toBeVisible()
  await page.locator('#chk13').getByRole('button', { name: 'I can’t read kana yet' }).click()
  await expect(page.locator('#chk13 .rh13')).toBeVisible()
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => document.cookie)).toBe('')
})
