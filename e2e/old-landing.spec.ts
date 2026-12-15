import { expect, test } from '@playwright/test'

// The landing page used to be at /tinyjapanese/landing/ too, so people may still have that address.

test('the old landing address leads to the site', async ({ page }) => {
  // Answers for the live site, so the test never opens it.
  await page.route('https://getkomichi.com/', (route) => route.fulfill({ contentType: 'text/html', body: 'the site' }))
  await page.goto('landing/')
  await page.waitForURL('https://getkomichi.com/')
})

test('its page has a link and no script, for a browser that doesn’t move on by itself', async ({ request }) => {
  const html = await (await request.get('landing/')).text()
  expect(html).toContain('<a href="https://getkomichi.com/">getkomichi.com</a>')
  expect(html).not.toContain('<script')
})

test('the app still opens at its own address', async ({ page }) => {
  await page.goto('')
  await expect(page).toHaveTitle(/Komichi/)
  await expect(page.locator('#root')).not.toBeEmpty()
})
