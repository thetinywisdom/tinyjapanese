import { expect, test } from '@playwright/test'

const SITE = 'http://localhost:4174/'

test('a visit and a sign-up are counted, with nothing about the person', async ({ page }) => {
  const sent: unknown[] = []
  await page.route('**/api/count', (route) => {
    sent.push(JSON.parse(route.request().postData() ?? 'null'))
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/subscribe', (route) => route.fulfill({ json: { ok: true } }))
  await page.goto(SITE)
  const join = page.locator('#join')
  await join.getByRole('textbox', { name: 'Your email' }).fill('learner@example.com')
  await join.getByRole('button', { name: 'Get your invite' }).click()
  await join.getByRole('radio', { name: 'Beginner, about N5–N4' }).click()
  await join.getByRole('button', { name: 'Finish sign-up' }).click()
  await expect(join.getByText(/You.re on the list/)).toBeVisible()
  await expect.poll(() => sent.length).toBe(3)
  expect(sent).toEqual([{ e: 'view', l: 'home' }, { e: 'signup-start' }, { e: 'signup-done' }])
})

test('“Don’t count my visits” stops every count, after a reload too, until “Count them again”', async ({ page }) => {
  let sent = 0
  await page.route('**/api/count', (route) => {
    sent++
    return route.fulfill({ status: 204 })
  })
  await page.goto(SITE)
  await expect.poll(() => sent).toBe(1)
  await page.getByRole('button', { name: 'Don’t count my visits' }).click()
  await expect(page.getByText('Your visits aren’t counted.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Count them again' })).toBeFocused()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Count them again' })).toBeVisible()
  await page.waitForTimeout(500)
  expect(sent).toBe(1)
  await page.getByRole('button', { name: 'Count them again' }).click()
  await expect(page.getByRole('button', { name: 'Don’t count my visits' })).toBeFocused()
})

test('with Global Privacy Control, nothing is sent and the footer says why', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }))
  let sent = 0
  await page.route('**/api/count', (route) => {
    sent++
    return route.fulfill({ status: 204 })
  })
  await page.goto(SITE)
  await expect(page.getByText('Your visits aren’t counted. Your browser asks sites not to.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Don’t count my visits' })).toHaveCount(0)
  await page.waitForTimeout(500)
  expect(sent).toBe(0)
})
