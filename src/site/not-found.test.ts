// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { fillPage } from './shell'

// What an address the site doesn't have shows, with the status 404 (Copywriter, Dec 27: website-support-privacy.md, part 3).
// Cloudflare serves it at any address, so everything it loads has an address from the root.
const source = readFileSync(new URL('404.html', import.meta.url), 'utf8')
const html = fillPage(source, '/404.html')
const main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'))
const text = (part: string) => part.replace(/<!--[^>]*-->/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

it('says the page isn’t there and leads to the home page, in the Copywriter’s words', () => {
  expect(html).toContain('<title>Page not found: Nobimichi</title>')
  expect(text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)![1])).toBe('Page not found')
  expect([...main.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([
    'There’s no page at this address. Check that it’s typed correctly, or start from the home page.',
    'Go to the home page',
  ])
  expect(main).toContain('<a href="/">Go to the home page</a>')
})

it('has the logo and the footer, as on Privacy', () => {
  expect(main).toContain('<a class="homelink" href="/"')
  expect(html).toMatch(/<footer class="foot">[\s\S]*href="\/privacy\/"[\s\S]*href="\/terms\/"[\s\S]*href="\/support\/"[\s\S]*href="\/credits\/"/)
})

it('is kept out of search engines: no description and no address of its own', () => {
  expect(html).toContain('<meta name="robots" content="noindex" />')
  expect(html).not.toContain('name="description"')
  expect(html).not.toContain('rel="canonical"')
})

it('loads its font from the right folder, as the pages next to it do', () => {
  expect(html).toContain('<link rel="preload" href="../../public/fonts/allo-variable-friendly.woff2"')
})

it('is light only and fills every marker', () => {
  expect(html).toContain('<html lang="en" class="sky day">')
  expect(html.replace(/<!--\/?email_off-->/g, '')).not.toContain('<!--')
})
