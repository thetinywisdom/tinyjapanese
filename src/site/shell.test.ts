// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { fillPage } from './shell'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const pages = [
  ['/', read('./index.html'), 'Komichi: an iPhone app for learning Japanese'],
  ['/privacy/', read('./privacy/index.html'), 'Privacy: Komichi'],
  ['/credits/', read('./credits/index.html'), 'Credits: Komichi'],
] as const

describe.each(pages)('the page at %s', (path, source, title) => {
  const html = fillPage(source, path)

  it('has its title, a description and its own address', () => {
    expect(html).toContain(`<title>${title}</title>`)
    expect(html).toMatch(/<meta name="description" content="[^"]{40,155}" \/>/)
    expect(html).toContain(`<link rel="canonical" href="https://getkomichi.com${path}" />`)
  })

  it('is light only, saves nothing on the device, and fills every marker', () => {
    expect(html).not.toMatch(/night|dark mode|localStorage/i)
    expect(html).toContain('<html lang="en" class="sky day">')
    expect(html.replace(/<!--\/?email_off-->/g, '')).not.toContain('<!--')
  })

  it('keeps Cloudflare from hiding the email addresses, which takes a script and breaks the links without one', () => {
    const links = html.match(/<a href="mailto:/g) ?? []
    expect(html.match(/<!--email_off--><a href="mailto:[^"]+">[^<]+<\/a><!--\/email_off-->/g) ?? []).toHaveLength(links.length)
  })

  it('loads nothing from another site', () => {
    const loaded = [...html.matchAll(/<(?:script|link|img|iframe)[^>]*(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1])
    expect(loaded.filter((url) => !url.startsWith('https://getkomichi.com/'))).toEqual([])
  })
})

describe('Privacy and Credits', () => {
  it.each(pages.slice(1))('%s reads without JavaScript, with a way back and both links', (path, source) => {
    const html = fillPage(source, path)
    expect(html).toContain('<a class="homelink" href="/" aria-label="Komichi home page">')
    expect(html).toContain('aria-label="Komichi"')
    expect(html).toMatch(new RegExp(`<a href="${path}" aria-current="page">`))
    expect(html.match(/<a href="\/(privacy|credits)\/"/g)).toHaveLength(2)
    expect(html).not.toContain('<script')
  })
})

describe('Privacy', () => {
  const html = pages[1][1]

  it('says what the waitlist is, what stays in the browser, and what people get', () => {
    expect(html).toContain('Your email address, when you join the waitlist. The form doesn’t ask for anything else.')
    expect(html).toContain('Your answers in “Find your level” stay in your browser. Nobody else sees them, and they’re gone when you close the page.')
    expect(html).toContain('<h2>What you get on the waitlist</h2>')
    expect(html).toContain('Everyone who joins the waitlist or the beta before paid plans open gets 40% off paid plans.')
    expect(html).not.toMatch(/beta list|the list\b|[$¥€]/)
  })
})
