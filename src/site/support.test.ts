// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { fillPage } from './shell'

// The Support page Apple asks for, word for word from the Copywriter (website-support-privacy.md, part 1, Dec 27), with curly quotes.
const source = readFileSync(new URL('support/index.html', import.meta.url), 'utf8')
const html = fillPage(source, '/support/')
const main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'))
const text = (part: string) => part.replace(/<!--[^>]*-->/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

it('has its title in the tab and its description', () => {
  expect(html).toContain('<title>Support: Nobimichi</title>')
  expect(source).toContain('<meta name="description" content="How to reach Nobimichi, and answers about a new phone, learning without internet and reporting a mistake." />')
})

it('has the email address first, then the three answers', () => {
  expect(text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)![1])).toBe('Support')
  expect([...main.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1])).toEqual(['Moving to a new phone', 'Learning without internet', 'A mistake in a lesson'])
  expect([...main.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([
    'Questions about Nobimichi, or something isn’t working? Write to support@nobimichi.com.',
    'In the app, you can also tap “Send feedback” in Settings. If you add your email address, I can answer you.',
    'Your progress is saved on your phone, and there’s no account. If you set up your new phone from a backup of your old one, your progress can come with it. To be sure, tap “Back up progress” in Settings on your old phone, and keep the file somewhere your new phone can reach. On the new phone, open Nobimichi and tap “Restore from a file” in Settings.',
    'You need internet only to download the lessons: the first time, and when you change the language. After that, you can learn without internet.',
    'Tap “Report a mistake” at the bottom of the item. It opens an email in your own mail app, with the item already in it. Add what’s wrong, then send it.',
  ])
})

it('links the support address, and gives no other address', () => {
  expect(main.match(/<a href="mailto:support@nobimichi\.com">support@nobimichi\.com<\/a>/g)).toHaveLength(1)
  expect(new Set(text(main).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g))).toEqual(new Set(['support@nobimichi.com']))
})

it('has its own link in the footer, marked as the page you are on', () => {
  expect(html).toContain('<a href="/support/" aria-current="page">Support</a>')
})

it('has no straight quotes or apostrophes in its words', () => {
  expect(text(main)).not.toMatch(/['"]/)
})
