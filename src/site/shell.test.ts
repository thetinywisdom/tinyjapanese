// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { fillPage } from './shell'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const pages = [
  ['/', read('./index.html'), 'Nobimichi: an iOS and Android app for learning Japanese'],
  ['/privacy/', read('./privacy/index.html'), 'Privacy: Nobimichi'],
  ['/credits/', read('./credits/index.html'), 'Credits: Nobimichi'],
  ['/terms/', read('./terms/index.html'), 'Terms of use: Nobimichi'],
  ['/id/terms/', read('./id/terms/index.html'), 'Ketentuan penggunaan: Nobimichi'],
  ['/support/', read('./support/index.html'), 'Support: Nobimichi'],
] as const

describe.each(pages)('the page at %s', (path, source, title) => {
  const html = fillPage(source, path)

  it('has its title, a description and its own address', () => {
    expect(html).toContain(`<title>${title}</title>`)
    expect(html).toMatch(/<meta name="description" content="[^"]{40,155}" \/>/)
    expect(html).toContain(`<link rel="canonical" href="https://nobimichi.com${path}" />`)
  })

  it('is light only, saves nothing on the device, and fills every marker', () => {
    expect(html).not.toMatch(/night|dark mode|localStorage/i)
    expect(html).toContain(`<html lang="${path.startsWith('/id/') ? 'id' : 'en'}" class="sky day">`)
    expect(html.replace(/<!--\/?email_off-->/g, '')).not.toContain('<!--')
  })

  it('keeps Cloudflare from hiding the email addresses, which takes a script and breaks the links without one', () => {
    const links = html.match(/<a href="mailto:/g) ?? []
    expect(html.match(/<!--email_off--><a href="mailto:[^"]+">[^<]+<\/a><!--\/email_off-->/g) ?? []).toHaveLength(links.length)
  })

  it('loads nothing from another site', () => {
    const loaded = [...html.matchAll(/<(?:script|link|img|iframe)[^>]*(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1])
    expect(loaded.filter((url) => !url.startsWith('https://nobimichi.com/'))).toEqual([])
  })
})

describe('the preview of a shared link', () => {
  const tags = (path: string, source: string) => Object.fromEntries([...fillPage(source, path).matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)" \/>/g)].map(([, name, content]) => [name, content]))

  it('has the home page’s own title and description, and an image with its size and an alt text', () => {
    const home = pages[0][1]
    const found = tags('/', home)
    expect(found).toEqual({
      'og:type': 'website',
      'og:site_name': 'Nobimichi',
      'og:url': 'https://nobimichi.com/',
      'og:title': pages[0][2],
      'og:description': home.match(/name="description" content="([^"]+)"/)![1],
      'og:image': 'https://nobimichi.com/link-preview-2.png',
      'og:image:type': 'image/png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': 'The Nobimichi logo: four tiles with の, び, み and ち, next to the name Nobimichi. Under it: Japanese is hard. This makes it easier.',
      'twitter:card': 'summary_large_image',
      'twitter:image:alt': found['og:image:alt'],
    })
  })

  it('is only for the home page', () => {
    for (const [path, source] of pages.slice(1)) expect(tags(path, source)).toEqual({})
  })

  it('has an image of the size the tags say', () => {
    const png = readFileSync(new URL('./link-preview-2.png', import.meta.url))
    expect(png.toString('latin1', 1, 4)).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  })

  // The Brand Designer’s final picture (Dec 24), from the app at iPhone 70ec150: the Learn screen with the Nobimichi logo.
  it('has the final Nobimichi picture', async () => {
    const { createHash } = await import('node:crypto')
    expect(createHash('sha256').update(readFileSync(new URL('./link-preview-2.png', import.meta.url))).digest('hex')).toBe(SHA)
  })
})

const SHA = 'd647fb857f79624246140f41ef97188cac48fa2241e55d4fb53e60663301a4d1'

describe('Privacy and Credits', () => {
  it.each(pages.slice(1))('%s reads without JavaScript, with a way back and both links', (path, source) => {
    const html = fillPage(source, path)
    expect(html).toContain('<a class="homelink" href="/" aria-label="Nobimichi home page">')
    expect(html).toContain('role="img" aria-label="Nobimichi"')
    expect(html).toMatch(new RegExp(`<a href="${path}" aria-current="page">`))
    expect(html.match(/<a href="\/(privacy|credits)\/"/g)).toHaveLength(2)
    expect(html).not.toContain('<script')
  })
})

describe('Privacy', () => {
  const html = pages[1][1]

  it('says what the waitlist is, what stays in the browser, and what people get', () => {
    expect(html).toContain('Your email address, when you join the waitlist. After that, the form asks which phone you use: iPhone or Android.')
    expect(html).toContain('This happens in your browser, and your phone choice isn’t sent until you press “Send my answer”. If you don’t answer, you’re still on the waitlist. The form doesn’t ask for anything else.')
    expect(html).toContain('saves your email address, your phone choice, and the date and time you joined.')
    expect(html).toContain('Your email address and your phone choice pass through it on the way to Kit,')
    expect(html).toContain('Kit keeps your email address and your phone choice until I delete them.')
    expect(html).toContain('Your answers in “Find your level” stay in your browser. Nobody else sees them, and they’re gone when you close the page.')
    expect(html).toContain('<h2>What you get on the waitlist</h2>')
    // For the waitlist only: Apple doesn't allow TestFlight in exchange for something (guideline 2.2).
    expect(html).toContain('Everyone who joins the waitlist before paid plans open gets 40% off paid plans.')
    expect(html).not.toMatch(/beta list|the list\b|[$¥€]/)
  })

  // Cloudflare adds its Web Analytics script to the live pages, so the page can't say nobody is tracked.
  it('names Cloudflare’s visitor statistics, and doesn’t claim that nothing is measured', () => {
    expect(html).not.toMatch(/track you|doesn’t track(?! individual people)/)
    expect(html).toContain('It runs on Cloudflare, which counts page views.')
    expect(html).toContain('This website, and the part that receives feedback from the app, run on <b>Cloudflare</b>, which counts page views.')
    expect(html).toContain('Cloudflare says it doesn’t track individual people across the websites that use it.')
    expect(html).toContain('Cloudflare counts page views. For each one, it records which page you opened, the page you came from, your country, your type of device, browser and system, and how fast the page loaded.')
  })
})

// Safari on iOS 18 adds a line to text with both text-wrap: balance and word-spacing, which only headings have. It doesn't know "pretty".
describe('the styles', () => {
  it('balance the lines of headings only in browsers that know text-wrap: pretty, and of paragraphs everywhere', () => {
    const css = read('./layout.css')
    expect(css).toContain(':root{--even-lines:wrap}@supports (text-wrap:pretty){:root{--even-lines:balance}}')
    const rules = [...css.matchAll(/([^{}]+)\{[^{}]*text-wrap:(balance|var\(--even-lines\))/g)].map(([, selector, wrap]) => [selector.split('\n').at(-1)!, wrap])
    expect(rules.length).toBeGreaterThan(8)
    for (const [selector, wrap] of rules) expect(wrap, selector).toBe(/\bh[123]$/.test(selector) ? 'var(--even-lines)' : 'balance')
  })

  // Safari on iOS 18 colours its bars without the strips, and there the lower one shows as a whiter line over the page.
  it('show the strips for Safari’s bars only in browsers that know text-wrap: pretty', () => {
    const layout = read('./layout.css')
    expect(layout).toContain('@supports (text-wrap:pretty){@media (max-width:899px){.bar:not(.dark)')
    expect(layout.match(/\.bar[^{}]*\{display:block\}/g)).toHaveLength(1)
  })

  // What stands still over the steps grows when Safari's bar gets smaller. With a last step that doesn't, it rests too high on the last feature.
  it('make the last step as tall as what stands still over it', () => {
    const layout = read('./layout.css')
    const height = /\.show\{[^}]*?(height:[^}]+)\}/.exec(layout)![1]
    expect(height).toBe('height:100vh;height:100dvh')
    // Rounded up to a whole pixel, where the page stops, or a thin line of the features stays at the top of the last part.
    expect(layout).toContain(`.steps > :last-child{${height};height:round(up,100dvh,1px)}`)
  })
})
