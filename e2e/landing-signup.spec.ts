import { expect, test, type Page } from '@playwright/test'

const SITE = 'http://localhost:4174/'

async function toStepTwo(page: Page) {
  const join = page.locator('#join')
  await join.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await join.getByRole('button', { name: 'Get your invite' }).click()
  await join.getByRole('radio', { name: 'Beginner, about N5–N4' }).click()
}

test('a sign-up is sent, then the page says you’re on the list', async ({ page }) => {
  let sent: unknown
  await page.route('**/api/subscribe', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await toStepTwo(page)
  await page.locator('#join').getByRole('button', { name: 'Finish sign-up' }).click()
  await expect(page.locator('#join').getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 2 })
})

test('a sign-up that doesn’t send says so, and can be tried again', async ({ page }) => {
  let ok = false
  await page.route('**/api/subscribe', (route) => route.fulfill({ status: ok ? 200 : 502, json: { ok } }))
  await page.goto(SITE)
  await toStepTwo(page)
  const finish = page.locator('#join').getByRole('button', { name: 'Finish sign-up' })
  await finish.click()
  await expect(page.locator('#join').getByRole('alert')).toBeVisible()
  await expect(page.getByText(/You.re on the list/)).toHaveCount(0)
  ok = true
  await finish.click()
  await expect(page.locator('#join').getByText(/You.re on the list/)).toBeVisible()
})

test('the copy of the page inside the app’s build has no endpoint, and never claims a sign-up', async ({ page }) => {
  await page.goto('landing/')
  await toStepTwo(page)
  await page.locator('#join').getByRole('button', { name: 'Finish sign-up' }).click()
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
  await check.getByRole('button', { name: 'Get your invite' }).click()
  await expect(check.getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 1 })
})

test('the first screen is the level check, with no email form above it; the last form skips “Where are you now?”', async ({ page }) => {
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
  await page.locator('#join').getByRole('button', { name: 'Get your invite' }).click()
  await expect(page.locator('#join').getByText(/You.re on the list/)).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 0 })
})

test('errors show under the field in words, not red', async ({ page }) => {
  await page.goto(SITE)
  await page.locator('#join').getByRole('button', { name: 'Get your invite' }).click()
  await expect(page.locator('#join').getByText('Type your email, like you@example.com')).toBeVisible()
  await expect(page.locator('#emf11')).toHaveAttribute('aria-invalid', 'true')
  await page.locator('#emf11').fill('learner@example.com')
  await page.locator('#join').getByRole('button', { name: 'Get your invite' }).click()
  await page.locator('#join').getByRole('button', { name: 'Finish sign-up' }).click()
  await expect(page.locator('#join').getByText('Choose where you are now')).toBeVisible()
})

test('the page sets no cookies, before or after a sign-up (the Privacy page says so)', async ({ page, context }) => {
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { ok: true } }))
  await page.goto(SITE)
  expect(await context.cookies()).toEqual([])
  const join = page.locator('#join')
  await join.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await join.getByRole('button', { name: 'Get your invite' }).click()
  await join.getByRole('radio', { name: 'Beginner, about N5–N4' }).click()
  await join.getByRole('button', { name: 'Finish sign-up' }).click()
  await expect(join.getByText(/You.re on the list/)).toBeVisible()
  await page.locator('#chk13').getByRole('button', { name: 'I can’t read kana yet' }).click()
  await expect(page.locator('#chk13 .rh13')).toBeVisible()
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => document.cookie)).toBe('')
})
