// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import worker, { parseSignup, type Env } from './index'

const assets = { fetch: vi.fn(async () => new Response('page')) }

function env(extra: Partial<Env> = {}): Env {
  return { ASSETS: assets, KIT_API_KEY: 'test-key', ...extra }
}

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('https://nobimichi.com/api/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://nobimichi.com', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function kitReplies(...statuses: number[]) {
  const calls: { url: string; headers: Headers; body: Record<string, unknown> }[] = []
  const mock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) })
    return new Response('{}', { status: statuses[calls.length - 1] ?? 200 })
  })
  vi.stubGlobal('fetch', mock)
  return calls
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('parseSignup', () => {
  it('accepts an email, trimming it', () => {
    expect(parseSignup('{"email":" a@b.co "}')).toEqual({ email: 'a@b.co', trap: false })
  })

  // A page someone opened before the form changed still sends a level. The sign-up counts; the level is dropped.
  it.each([
    ['a level', '{"email":"a@b.co","level":2}'],
    ['a level that makes no sense', '{"email":"a@b.co","level":"x"}'],
  ])('ignores %s', (_, raw) => {
    expect(parseSignup(raw)).toEqual({ email: 'a@b.co', trap: false })
  })

  it.each([
    ['not json', 'nope'],
    ['no email', '{}'],
    ['a bad email', '{"email":"a@b"}'],
    ['an email with spaces', '{"email":"a b@c.de"}'],
    ['a body that is too long', JSON.stringify({ email: 'a@b.co', pad: 'x'.repeat(3000) })],
  ])('refuses %s', (_, raw) => {
    expect(parseSignup(raw)).toBeNull()
  })
})

describe('POST /api/subscribe', () => {
  it('adds only the email to Kit, and says ok with a pass for the next question', async () => {
    const calls = kitReplies(201)
    const res = await worker.fetch(post({ email: 'a@b.co' }), env())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, pass: expect.stringMatching(/^[0-9a-z]+\.[\w-]{43}$/) })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('https://api.kit.com/v4/subscribers')
    expect(calls[0].headers.get('X-Kit-Api-Key')).toBe('test-key')
    expect(calls[0].body).toEqual({ email_address: 'a@b.co' })
  })

  // Kit can email people who are added to a form. A sign-up must send no email, so a form left in the settings is ignored.
  it('never adds anyone to a Kit form', async () => {
    const calls = kitReplies(201, 201)
    const left = { KIT_FORM_ID: '42' } as Partial<Env>
    await worker.fetch(post({ email: 'a@b.co' }), env(left))
    expect(calls.map((c) => c.url)).toEqual(['https://api.kit.com/v4/subscribers'])
  })

  it('reports a failure when Kit refuses, without Kit’s details', async () => {
    kitReplies(422)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co' }), env())
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ ok: false })
  })

  it('says it’s too many sign-ups, not a failure, when Kit is over its limit', async () => {
    kitReplies(429)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co' }), env())
    expect(res.status).toBe(429)
    expect(await res.json()).toEqual({ ok: false })
  })

  it('reports a failure when Kit can’t be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('down'))))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co' }), env())
    expect(res.status).toBe(502)
  })

  it('refuses a bad body without calling Kit', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'nope' }), env())
    expect(res.status).toBe(400)
    expect(calls).toHaveLength(0)
  })

  it('refuses another site’s form', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'a@b.co' }, { origin: 'https://example.com' }), env())
    expect(res.status).toBe(403)
    expect(calls).toHaveLength(0)
  })

  it('says ok to a script that fills the hidden field, and adds nobody', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'a@b.co', website: 'http://spam' }), env())
    expect(res.status).toBe(200)
    expect(calls).toHaveLength(0)
  })

  it('slows down a caller over the limit', async () => {
    const calls = kitReplies()
    const SIGNUP_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const res = await worker.fetch(post({ email: 'a@b.co' }, { 'cf-connecting-ip': '1.2.3.4' }), env({ SIGNUP_LIMIT }))
    expect(res.status).toBe(429)
    expect(SIGNUP_LIMIT.limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
    expect(calls).toHaveLength(0)
  })

  it('fails plainly when the key is missing', async () => {
    const calls = kitReplies()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co' }), env({ KIT_API_KEY: undefined }))
    expect(res.status).toBe(503)
    expect(calls).toHaveLength(0)
  })

  it('only takes POST', async () => {
    const res = await worker.fetch(new Request('https://nobimichi.com/api/subscribe'), env())
    expect(res.status).toBe(405)
  })
})

describe('everything else', () => {
  it('serves the page', async () => {
    const res = await worker.fetch(new Request('https://nobimichi.com/'), env())
    expect(await res.text()).toBe('page')
  })

  // Cloudflare answers an address the site doesn't have with its 404.html and the status 404 (not_found_handling in
  // wrangler.jsonc). The Worker passes that on, so the address doesn't quietly show the home page.
  it('passes on the not-found page for an unknown address, with its 404', async () => {
    assets.fetch.mockResolvedValueOnce(new Response('not found page', { status: 404 }))
    const res = await worker.fetch(new Request('https://nobimichi.com/nope'), env())
    expect(res.status).toBe(404)
    expect(res.headers.get('location')).toBeNull()
    expect(await res.text()).toBe('not found page')
  })

  it('has no other endpoints', async () => {
    const res = await worker.fetch(new Request('https://nobimichi.com/api/other'), env())
    expect(res.status).toBe(404)
  })
})

// The site's first address, from before the name changed. Links to it and pages opened there still reach the site.
describe('getkomichi.com', () => {
  it.each([
    ['https://getkomichi.com/', 'https://nobimichi.com/'],
    ['https://getkomichi.com/privacy/', 'https://nobimichi.com/privacy/'],
    ['https://getkomichi.com/?ref=x', 'https://nobimichi.com/?ref=x'],
    ['https://getkomichi.com/link-preview.png', 'https://nobimichi.com/link-preview.png'],
  // For now not for good (302): browsers remember a 301, and people who came then would stay on nobimichi.com if the site goes back.
  ])('leads %s to the same page on nobimichi.com, for now', async (from, to) => {
    const res = await worker.fetch(new Request(from), env())
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe(to)
    expect(res.headers.has('set-cookie')).toBe(false)
  })

  // A redirect would lose them: a browser sends a POST on as a GET, or not at all to another site.
  it('still takes a sign-up from a page that was opened there', async () => {
    const calls = kitReplies(201)
    const res = await worker.fetch(
      new Request('https://getkomichi.com/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'https://getkomichi.com' },
        body: JSON.stringify({ email: 'a@b.co' }),
      }),
      env(),
    )
    expect(res.status).toBe(200)
    expect(calls).toHaveLength(1)
  })

  it('still refuses a sign-up from another site', async () => {
    const res = await worker.fetch(
      new Request('https://getkomichi.com/api/subscribe', { method: 'POST', headers: { origin: 'https://nobimichi.com' }, body: '{"email":"a@b.co"}' }),
      env(),
    )
    expect(res.status).toBe(403)
  })
})

// The Privacy page says "We don't set cookies." Every answer the Worker gives keeps that true.
// (A cookie Cloudflare's edge adds is caught after each deploy, in .github/workflows/site.yml.)
describe('no cookies', () => {
  it.each([
    ['a sign-up', () => { kitReplies(201); return post({ email: 'a@b.co' }) }],
    ['a refused sign-up', () => post('nope')],
    ['another site’s form', () => post({ email: 'a@b.co' }, { origin: 'https://example.com' })],
    ['a GET on the endpoint', () => new Request('https://nobimichi.com/api/subscribe')],
    ['an unknown endpoint', () => new Request('https://nobimichi.com/api/nope')],
    ['the page', () => new Request('https://nobimichi.com/')],
  ])('sets none on %s', async (_, request) => {
    const res = await worker.fetch(request(), env())
    expect(res.headers.has('set-cookie')).toBe(false)
  })
})
