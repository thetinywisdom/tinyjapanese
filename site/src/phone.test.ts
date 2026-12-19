// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { forgetTags, type Env } from './index'

const DAY = 24 * 60 * 60 * 1000
const assets = { fetch: vi.fn(async () => new Response('page')) }
const env = (extra: Partial<Env> = {}): Env => ({ ASSETS: assets, KIT_API_KEY: 'test-key', ...extra })

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://getkomichi.com${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://getkomichi.com', ...headers },
    body: JSON.stringify(body),
  })

/** A pretend Kit: a list of people, and tags that are made once for each name. `fail` answers with that status instead, for as long as it returns one. */
function pretendKit(people: string[] = []) {
  const kit = {
    people: new Set(people),
    tags: new Map<string, { id: number; on: Set<string> }>(),
    calls: [] as string[],
    fail: (_call: string): number | 'down' | undefined => undefined,
  }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      const path = String(url).replace('https://api.kit.com/v4', '')
      const body = JSON.parse(String(init?.body)) as { email_address: string; name: string }
      kit.calls.push(path)
      expect(new Headers(init?.headers).get('X-Kit-Api-Key')).toBe('test-key')
      const fails = kit.fail(path)
      if (fails === 'down') throw new Error('down')
      if (fails) return new Response('Retry later', { status: fails })
      if (path === '/subscribers') {
        const known = kit.people.has(body.email_address)
        kit.people.add(body.email_address)
        return Response.json({ subscriber: { id: known ? 7 : 4000, email_address: body.email_address } }, { status: known ? 200 : 201 })
      }
      if (path === '/tags') {
        const known = kit.tags.get(body.name)
        if (!known) kit.tags.set(body.name, { id: 100 + kit.tags.size, on: new Set() })
        return Response.json({ tag: { id: kit.tags.get(body.name)!.id, name: body.name } }, { status: known ? 200 : 201 })
      }
      const tag = [...kit.tags.values()].find((t) => path === `/tags/${t.id}/subscribers`)
      if (!tag || !kit.people.has(body.email_address)) return Response.json({ errors: ['Not Found'] }, { status: 404 })
      tag.on.add(body.email_address)
      return Response.json({ subscriber: {} }, { status: 201 })
    }),
  )
  return kit
}

/** Sends a request, and waits for what the Worker still does after its answer. */
async function send(request: Request, on = env()) {
  const after: Promise<unknown>[] = []
  const res = await worker.fetch(request, on, { waitUntil: (work) => void after.push(work) })
  const said = (await res.json()) as { ok: boolean; pass?: string }
  return { status: res.status, said, after: () => Promise.all(after) }
}
const join = async (email: string, on?: Env) => (await send(post('/api/subscribe', { email, website: '' }), on)).said.pass!
const tagged = (kit: ReturnType<typeof pretendKit>) => Object.fromEntries([...kit.tags].map(([name, { on }]) => [name, [...on]]))

let log: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  forgetTags()
  log = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('the answer to "Which phone do you use?"', () => {
  it.each([
    ['iphone', { iPhone: ['a@b.co'] }],
    ['android', { Android: ['a@b.co'] }],
  ])('puts a tag for %s on the person who just joined', async (phone, tags) => {
    const kit = pretendKit()
    const pass = await join('a@b.co')
    const { status, said, after } = await send(post('/api/phone', { email: 'a@b.co', phone, pass }))
    await after()
    expect([status, said]).toEqual([200, { ok: true }])
    expect(tagged(kit)).toEqual(tags)
  })

  it('adds the tag for someone who was on the list already', async () => {
    const kit = pretendKit(['old@b.co'])
    const pass = await join('old@b.co')
    await (await send(post('/api/phone', { email: 'old@b.co', phone: 'android', pass }))).after()
    expect(tagged(kit)).toEqual({ Android: ['old@b.co'] })
  })

  it('asks Kit for the tag only once, and then keeps its number', async () => {
    const kit = pretendKit()
    for (const email of ['a@b.co', 'c@d.co']) await (await send(post('/api/phone', { email, phone: 'iphone', pass: await join(email) }))).after()
    expect(kit.calls.filter((c) => c === '/tags')).toHaveLength(1)
    expect(tagged(kit)).toEqual({ iPhone: ['a@b.co', 'c@d.co'] })
  })
})

describe('the pass that a sign-up gives', () => {
  it('says nothing about who is on the list: a new and an old email get the same kind of answer', async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 19) })
    pretendKit(['old@b.co'])
    const fresh = await send(post('/api/subscribe', { email: 'new@b.co' }))
    const old = await send(post('/api/subscribe', { email: 'old@b.co' }))
    const shape = ({ status, said }: typeof old) => [status, said.ok, Object.keys(said), said.pass!.split('.').map((part) => part.length), said.pass!.split('.')[0]]
    expect(shape(old)).toEqual(shape(fresh))
  })

  it('works only for the email it was given for', async () => {
    const kit = pretendKit(['victim@b.co'])
    const pass = await join('a@b.co')
    const { status, said } = await send(post('/api/phone', { email: 'victim@b.co', phone: 'android', pass }))
    expect([status, said]).toEqual([403, { ok: false }])
    expect(kit.tags.size).toBe(0)
  })

  it('answers the same for an email on the list and one that isn’t, without a pass that fits', async () => {
    pretendKit(['on@b.co'])
    const answers = await Promise.all(['on@b.co', 'off@b.co'].map((email) => send(post('/api/phone', { email, phone: 'iphone', pass: 'x.y' }))))
    expect(answers.map(({ status, said }) => [status, said])).toEqual([[403, { ok: false }], [403, { ok: false }]])
  })

  it('works for 1 day', async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 19) })
    pretendKit()
    const pass = await join('a@b.co')
    const answer = () => send(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass }))
    vi.setSystemTime(Date.now() + DAY - 1000)
    expect((await answer()).status).toBe(200)
    vi.setSystemTime(Date.now() + 2000)
    expect((await answer()).status).toBe(403)
  })

  it('can’t be given more time', async () => {
    pretendKit()
    const [, signature] = (await join('a@b.co')).split('.')
    const later = `${(Date.now() + 30 * DAY).toString(36)}.${signature}`
    expect((await send(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass: later }))).status).toBe(403)
  })

  it('isn’t given when the sign-up fails, or to a script that fills the hidden field', async () => {
    const kit = pretendKit()
    expect((await send(post('/api/subscribe', { email: 'a@b.co', website: 'spam' }))).said).toEqual({ ok: true })
    kit.fail = () => 500
    expect((await send(post('/api/subscribe', { email: 'a@b.co' }))).said).toEqual({ ok: false })
  })
})

describe('when the tag can’t be saved', () => {
  it('answers ok at once, tries once more, and keeps the person on the list', async () => {
    const kit = pretendKit()
    const pass = await join('a@b.co')
    let first = true
    kit.fail = (call) => (call.endsWith('/subscribers') && first ? ((first = false), 429) : undefined)
    vi.useFakeTimers()
    const { status, after } = await send(post('/api/phone', { email: 'a@b.co', phone: 'android', pass }))
    expect(status).toBe(200)
    expect(tagged(kit)).toEqual({ Android: [] })
    const done = after()
    await vi.advanceTimersByTimeAsync(10_000)
    await done
    expect(tagged(kit)).toEqual({ Android: ['a@b.co'] })
    expect(log).not.toHaveBeenCalled()
  })

  it.each([['Kit refuses', 500], ['Kit is over its limit', 429], ['Kit can’t be reached', 'down']] as const)('gives up after the second try when %s, and logs it without the email', async (_, fails) => {
    const kit = pretendKit()
    const pass = await join('a@b.co')
    kit.fail = () => fails
    vi.useFakeTimers()
    const { status, after } = await send(post('/api/phone', { email: 'a@b.co', phone: 'android', pass }))
    const done = after()
    await vi.advanceTimersByTimeAsync(30_000)
    await done
    expect(status).toBe(200)
    expect(kit.calls.filter((c) => c === '/tags')).toHaveLength(2)
    expect(kit.people.has('a@b.co')).toBe(true)
    expect(log).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(log.mock.calls)).not.toContain('a@b.co')
  })

  it('makes the tag again when someone deleted it in Kit', async () => {
    const kit = pretendKit()
    await (await send(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass: await join('a@b.co') }))).after()
    kit.tags.clear()
    kit.tags.set('Other', { id: 999, on: new Set() })
    const pass = await join('c@d.co')
    vi.useFakeTimers()
    const { after } = await send(post('/api/phone', { email: 'c@d.co', phone: 'iphone', pass }))
    const done = after()
    await vi.advanceTimersByTimeAsync(10_000)
    await done
    expect(tagged(kit)).toEqual({ Other: [], iPhone: ['c@d.co'] })
  })
})

describe('POST /api/phone refuses', () => {
  it.each([
    ['no phone', { phone: undefined }],
    ['another phone', { phone: 'windows' }],
    ['a phone every object has', { phone: 'constructor' }],
    ['no pass', { pass: undefined }],
    ['no email', { email: undefined }],
  ])('%s', async (_, change) => {
    const kit = pretendKit()
    const pass = await join('a@b.co')
    const { status, said } = await send(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass, ...change }))
    expect([status, said]).toEqual([400, { ok: false }])
    expect(kit.tags.size).toBe(0)
  })

  it('another site’s form, and anything but POST', async () => {
    pretendKit()
    expect((await send(post('/api/phone', {}, { origin: 'https://example.com' }))).status).toBe(403)
    expect((await send(new Request('https://getkomichi.com/api/phone'))).status).toBe(405)
  })

  it('a caller over the limit, and counts answers apart from sign-ups', async () => {
    const kit = pretendKit()
    const pass = await join('a@b.co')
    const PHONE_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const SIGNUP_LIMIT = { limit: vi.fn(async () => ({ success: true })) }
    const { status } = await send(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass }, { 'cf-connecting-ip': '1.2.3.4' }), env({ PHONE_LIMIT, SIGNUP_LIMIT }))
    expect(status).toBe(429)
    expect(PHONE_LIMIT.limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
    expect(SIGNUP_LIMIT.limit).not.toHaveBeenCalled()
    expect(kit.tags.size).toBe(0)
  })

  it('and sets no cookie', async () => {
    pretendKit()
    const res = await worker.fetch(post('/api/phone', { email: 'a@b.co', phone: 'iphone', pass: await join('a@b.co') }), env(), { waitUntil: () => {} })
    expect(res.headers.has('set-cookie')).toBe(false)
  })
})
