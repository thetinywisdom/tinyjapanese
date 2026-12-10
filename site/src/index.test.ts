// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import worker, { LEVELS, parseLevel, parseSignup, type Env } from './index'

const assets = { fetch: vi.fn(async () => new Response('page')) }

function env(extra: Partial<Env> = {}): Env {
  return { ASSETS: assets, KIT_API_KEY: 'test-key', ...extra }
}

function post(body: unknown, headers: Record<string, string> = {}, path = '/api/subscribe'): Request {
  return new Request('https://getkomichi.com' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://getkomichi.com', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function kitReplies(...statuses: number[]) {
  const calls: { url: string; headers: Headers; body: Record<string, unknown> | undefined }[] = []
  const mock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), headers: new Headers(init?.headers), body: init?.body ? JSON.parse(String(init.body)) : undefined })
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
  it('accepts an email and a level, trimming the email', () => {
    expect(parseSignup('{"email":" a@b.co ","level":2}')).toEqual({ email: 'a@b.co', level: 2, source: null, trap: false })
  })

  it('accepts a sign-up with no level yet: the price card and the closing band ask after', () => {
    expect(parseSignup('{"email":"a@b.co","source":"price"}')).toEqual({ email: 'a@b.co', level: null, source: 'price', trap: false })
    expect(parseSignup('{"email":"a@b.co","level":null}')?.level).toBeNull()
  })

  it('keeps a known source and drops anything else without refusing the sign-up', () => {
    expect(parseSignup('{"email":"a@b.co","level":2,"source":"price"}')?.source).toBe('price')
    expect(parseSignup('{"email":"a@b.co","level":2,"source":"check"}')?.source).toBe('check')
    expect(parseSignup('{"email":"a@b.co","level":2,"source":"join"}')?.source).toBe('join')
    expect(parseSignup('{"email":"a@b.co","level":2,"source":"<b>ad</b>"}')?.source).toBeNull()
    expect(parseSignup('{"email":"a@b.co","level":2,"source":7}')?.source).toBeNull()
  })

  it.each([
    ['not json', 'nope'],
    ['no email', '{"level":1}'],
    ['a bad email', '{"email":"a@b","level":1}'],
    ['an email with spaces', '{"email":"a b@c.de","level":1}'],
    ['a level off the list', `{"email":"a@b.co","level":${LEVELS.length}}`],
    ['a level that is not whole', '{"email":"a@b.co","level":1.5}'],
    ['a body that is too long', JSON.stringify({ email: 'a@b.co', level: 1, pad: 'x'.repeat(3000) })],
  ])('refuses %s', (_, raw) => {
    expect(parseSignup(raw)).toBeNull()
  })
})

describe('parseLevel', () => {
  it('accepts an email and a level', () => {
    expect(parseLevel('{"email":" a@b.co ","level":4}')).toEqual({ email: 'a@b.co', level: 4 })
  })
  it.each([
    ['no level', '{"email":"a@b.co"}'],
    ['a level off the list', `{"email":"a@b.co","level":${LEVELS.length}}`],
    ['a bad email', '{"email":"a@b","level":1}'],
    ['not json', 'nope'],
  ])('refuses %s', (_, raw) => {
    expect(parseLevel(raw)).toBeNull()
  })
})

/** Kit's answers in order, each a status and a JSON body. */
function kitAnswers(...answers: [number, unknown][]) {
  const calls: { url: string; method: string; body: Record<string, unknown> | undefined }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), method: init?.method ?? 'GET', body: init?.body ? JSON.parse(String(init.body)) : undefined })
      const [status, body] = answers[calls.length - 1] ?? [200, {}]
      return new Response(JSON.stringify(body), { status })
    }),
  )
  return calls
}

describe('POST /api/level', () => {
  it('finds the subscriber by email and changes only their level', async () => {
    const calls = kitAnswers([200, { subscribers: [{ id: 42 }] }], [200, {}])
    const res = await worker.fetch(post({ email: 'a+b@c.co', level: 3 }, {}, '/api/level'), env({ KIT_FORM_ID: '9' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(calls).toHaveLength(2)
    expect(calls[0]).toMatchObject({ method: 'GET', url: 'https://api.kit.com/v4/subscribers?email_address=a%2Bb%40c.co&status=all' })
    expect(calls[1]).toEqual({
      method: 'PUT',
      url: 'https://api.kit.com/v4/subscribers/42',
      body: { email_address: 'a+b@c.co', fields: { level: 'Intermediate, about N3' } },
    })
  })

  it('never adds anyone: an email that isn’t on the list gets 404 and no update', async () => {
    const calls = kitAnswers([200, { subscribers: [] }])
    const res = await worker.fetch(post({ email: 'a@b.co', level: 1 }, {}, '/api/level'), env({ KIT_FORM_ID: '9' }))
    expect(res.status).toBe(404)
    expect(calls).toHaveLength(1)
  })

  it('says 502 and logs when Kit refuses the update', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    kitAnswers([200, { subscribers: [{ id: 42 }] }], [422, {}])
    const res = await worker.fetch(post({ email: 'a@b.co', level: 1 }, {}, '/api/level'), env())
    expect(res.status).toBe(502)
    expect(log).toHaveBeenCalledWith('kit update', 422)
  })

  it('refuses a bad body, another site, and a GET, before calling Kit', async () => {
    const calls = kitAnswers()
    expect((await worker.fetch(post({ email: 'a@b.co' }, {}, '/api/level'), env())).status).toBe(400)
    expect((await worker.fetch(post({ email: 'a@b.co', level: 1 }, { origin: 'https://evil.example' }, '/api/level'), env())).status).toBe(403)
    expect((await worker.fetch(new Request('https://getkomichi.com/api/level'), env())).status).toBe(405)
    expect(calls).toHaveLength(0)
  })

  it('shares the sign-up limit', async () => {
    const calls = kitAnswers()
    const res = await worker.fetch(
      post({ email: 'a@b.co', level: 1 }, {}, '/api/level'),
      env({ SIGNUP_LIMIT: { limit: async () => ({ success: false }) } }),
    )
    expect(res.status).toBe(429)
    expect(calls).toHaveLength(0)
  })
})

describe('POST /api/subscribe', () => {
  it('signs up with no level, sending no level field', async () => {
    const calls = kitReplies(201)
    const res = await worker.fetch(post({ email: 'a@b.co', source: 'join' }), env())
    expect(res.status).toBe(200)
    expect(calls[0].body).toEqual({ email_address: 'a@b.co', fields: {} })
  })

  it('adds the subscriber to Kit with the level, and says ok', async () => {
    const calls = kitReplies(201)
    const res = await worker.fetch(post({ email: 'a@b.co', level: 2 }), env())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('https://api.kit.com/v4/subscribers')
    expect(calls[0].headers.get('X-Kit-Api-Key')).toBe('test-key')
    expect(calls[0].body).toEqual({ email_address: 'a@b.co', fields: { level: 'Beginner, about N5–N4' } })
  })

  it('sends the source to Kit only once its field is set up', async () => {
    let calls = kitReplies(201)
    await worker.fetch(post({ email: 'a@b.co', level: 2, source: 'price' }), env())
    expect(calls[0].body).toEqual({ email_address: 'a@b.co', fields: { level: 'Beginner, about N5–N4' } })
    calls = kitReplies(201)
    await worker.fetch(post({ email: 'a@b.co', level: 2, source: 'price' }), env({ KIT_SOURCE_FIELD: 'source' }))
    expect(calls[0].body).toEqual({ email_address: 'a@b.co', fields: { level: 'Beginner, about N5–N4', source: 'price' } })
  })

  it('also adds them to the form when one is set', async () => {
    const calls = kitReplies(201, 201)
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }), env({ KIT_FORM_ID: '42' }))
    expect(res.status).toBe(200)
    expect(calls[1].url).toBe('https://api.kit.com/v4/forms/42/subscribers')
    expect(calls[1].body).toEqual({ email_address: 'a@b.co', referrer: 'https://getkomichi.com/' })
  })

  it('reports a failure when Kit refuses, without Kit’s details', async () => {
    kitReplies(422)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }), env())
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ ok: false })
  })

  it('reports a failure when Kit can’t be reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('down'))),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }), env())
    expect(res.status).toBe(502)
  })

  it('refuses a bad body without calling Kit', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'nope', level: 0 }), env())
    expect(res.status).toBe(400)
    expect(calls).toHaveLength(0)
  })

  it('refuses another site’s form', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }, { origin: 'https://example.com' }), env())
    expect(res.status).toBe(403)
    expect(calls).toHaveLength(0)
  })

  it('says ok to a script that fills the hidden field, and adds nobody', async () => {
    const calls = kitReplies()
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0, website: 'http://spam' }), env())
    expect(res.status).toBe(200)
    expect(calls).toHaveLength(0)
  })

  it('slows down a caller over the limit', async () => {
    const calls = kitReplies()
    const SIGNUP_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }, { 'cf-connecting-ip': '1.2.3.4' }), env({ SIGNUP_LIMIT }))
    expect(res.status).toBe(429)
    expect(SIGNUP_LIMIT.limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
    expect(calls).toHaveLength(0)
  })

  it('fails plainly when the key is missing', async () => {
    const calls = kitReplies()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }), env({ KIT_API_KEY: undefined }))
    expect(res.status).toBe(503)
    expect(calls).toHaveLength(0)
  })

  it('only takes POST', async () => {
    const res = await worker.fetch(new Request('https://getkomichi.com/api/subscribe'), env())
    expect(res.status).toBe(405)
  })
})

describe('everything else', () => {
  it('serves the page', async () => {
    const res = await worker.fetch(new Request('https://getkomichi.com/'), env())
    expect(await res.text()).toBe('page')
  })

  it('leads an unknown address back to the page', async () => {
    assets.fetch.mockResolvedValueOnce(new Response('', { status: 404 }))
    const res = await worker.fetch(new Request('https://getkomichi.com/nope'), env())
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe('https://getkomichi.com/')
  })

  it('has no other endpoints', async () => {
    const res = await worker.fetch(new Request('https://getkomichi.com/api/other'), env())
    expect(res.status).toBe(404)
  })
})

// The Privacy page says "We don't set cookies." Every answer the Worker gives keeps that true.
// (A cookie Cloudflare's edge adds is caught after each deploy, in .github/workflows/site.yml.)
describe('no cookies', () => {
  it.each([
    [
      'a sign-up',
      () => {
        kitReplies(201)
        return post({ email: 'a@b.co', level: 2 })
      },
    ],
    ['a refused sign-up', () => post('nope')],
    ['another site’s form', () => post({ email: 'a@b.co', level: 2 }, { origin: 'https://example.com' })],
    ['a GET on the endpoint', () => new Request('https://getkomichi.com/api/subscribe')],
    ['an unknown endpoint', () => new Request('https://getkomichi.com/api/nope')],
    ['the page', () => new Request('https://getkomichi.com/')],
  ])('sets none on %s', async (_, request) => {
    const res = await worker.fetch(request(), env())
    expect(res.headers.has('set-cookie')).toBe(false)
  })
})
