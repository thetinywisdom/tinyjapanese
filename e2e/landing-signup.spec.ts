import { expect, test, type Page } from '@playwright/test'

const SITE = 'http://localhost:4174/'

async function toStepTwo(page: Page) {
  await page.getByRole('textbox', { name: 'Your email' }).first().fill('learner@example.com')
  await page.getByRole('button', { name: 'Get your invite' }).first().click()
  await page.getByRole('radio', { name: 'Beginner, about N5–N4' }).first().click()
}

test('a sign-up is sent, then the page says you’re on the list', async ({ page }) => {
  let sent: unknown
  await page.route('**/api/subscribe', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(SITE)
  await toStepTwo(page)
  await page.getByRole('button', { name: 'Finish sign-up' }).first().click()
  await expect(page.getByText(/You.re on the list/).first()).toBeVisible()
  expect(sent).toEqual({ email: 'learner@example.com', level: 2 })
})

test('a sign-up that doesn’t send says so, and can be tried again', async ({ page }) => {
  let ok = false
  await page.route('**/api/subscribe', (route) => route.fulfill({ status: ok ? 200 : 502, json: { ok } }))
  await page.goto(SITE)
  await toStepTwo(page)
  const finish = page.getByRole('button', { name: 'Finish sign-up' }).first()
  await finish.click()
  await expect(page.getByRole('alert').first()).toBeVisible()
  await expect(page.getByText(/You.re on the list/)).toHaveCount(0)
  ok = true
  await finish.click()
  await expect(page.getByText(/You.re on the list/).first()).toBeVisible()
})

test('the copy of the page inside the app’s build has no endpoint, and never claims a sign-up', async ({ page }) => {
  await page.goto('landing/')
  await toStepTwo(page)
  await page.getByRole('button', { name: 'Finish sign-up' }).first().click()
  await expect(page.getByRole('alert').first()).toBeVisible()
  await expect(page.getByText(/You.re on the list/)).toHaveCount(0)
})
