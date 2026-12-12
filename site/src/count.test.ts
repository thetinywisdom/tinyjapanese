// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { cleanUp, firstKeptDay, parseCount, today, type CountsDB } from './count'
import worker, { type Env } from './index'

/** A stand-in for D1 that records each statement and its values. */
function fakeDB() {
  const runs: { sql: string; values: unknown[] }[] = []
  const db: CountsDB = {
    prepare: (sql) => ({ bind: (...values) => ({ run: async () => void runs.push({ sql, values }) }) }),
  }
  return { db, runs }
}

function env(extra: Partial<Env> = {}): Env {
  return { ASSETS: { fetch: vi.fn(async () => new Response('page')) }, ...extra }
}

function count(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('https://getkomichi.com/api/count', {
    method: 'POST',
    headers: { 'content-type': 'text/plain', origin: 'https://getkomichi.com', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('parseCount', () => {
  it.each([
    [{ e: 'view', l: 'home' }, 'view', 'home'],
    [{ e: 'view', l: 'credits' }, 'view', 'credits'],
    [{ e: 'from', l: 'news.ycombinator.com' }, 'from', 'news.ycombinator.com'],
    [{ e: 'signup-start' }, 'signup-start', ''],
    [{ e: 'signup-done', l: '' }, 'signup-done', ''],
  ])('takes %j', (body, event, label) => {
    expect(parseCount(JSON.stringify(body))).toEqual({ event, label })
  })

  it.each([
    ['not json', 'nope'],
    ['an unknown event', { e: 'click', l: 'home' }],
    ['a page off the list', { e: 'view', l: '/somewhere' }],
    ['a full address as the referrer', { e: 'from', l: 'https://example.com/a?b=c' }],
    ['a referrer with a path', { e: 'from', l: 'example.com/a' }],
    ['a referrer with capitals', { e: 'from', l: 'Example.com' }],
    ['a referrer with no dot', { e: 'from', l: 'localhost' }],
    ['a label on an event that takes none', { e: 'signup-start', l: 'a@b.co' }],
    ['a name from the object prototype', { e: 'constructor', l: '' }],
    ['a body that is too long', { e: 'view', l: 'home', pad: 'x'.repeat(300) }],
  ])('refuses %s', (_, body) => {
    expect(parseCount(typeof body === 'string' ? body : JSON.stringify(body))).toBeNull()
  })
})

describe('POST /api/count', () => {
  it('adds one to today’s total, and keeps nothing else', async () => {
    const { db, runs } = fakeDB()
    const res = await worker.fetch(count({ e: 'view', l: 'home' }, { 'cf-connecting-ip': '203.0.113.9', 'user-agent': 'Test/1.0' }), env({ COUNTS: db }))
    expect(res.status).toBe(204)
    expect(runs).toHaveLength(1)
    expect(runs[0].sql).toMatch(/^INSERT INTO counts \(day, event, label, n\)/)
    // The only values stored: the day, the event and the label.
    expect(runs[0].values).toEqual([today(), 'view', 'home'])
  })

  it('counts nothing when the browser sends Global Privacy Control', async () => {
    const { db, runs } = fakeDB()
    const res = await worker.fetch(count({ e: 'view', l: 'home' }, { 'sec-gpc': '1' }), env({ COUNTS: db }))
    expect(res.status).toBe(204)
    expect(runs).toHaveLength(0)
  })

  it('refuses a count it doesn’t know, and stores nothing', async () => {
    const { db, runs } = fakeDB()
    const res = await worker.fetch(count({ e: 'view', l: 'a@b.co' }), env({ COUNTS: db }))
    expect(res.status).toBe(400)
    expect(runs).toHaveLength(0)
  })

  it('refuses another site', async () => {
    const { db, runs } = fakeDB()
    const res = await worker.fetch(count({ e: 'view', l: 'home' }, { origin: 'https://example.com' }), env({ COUNTS: db }))
    expect(res.status).toBe(403)
    expect(runs).toHaveLength(0)
  })

  it('slows down a caller over the limit, and stores nothing', async () => {
    const { db, runs } = fakeDB()
    const limit = vi.fn(async () => ({ success: false }))
    const res = await worker.fetch(count({ e: 'view', l: 'home' }), env({ COUNTS: db, COUNT_LIMIT: { limit } }))
    expect(res.status).toBe(429)
    expect(runs).toHaveLength(0)
  })

  it('only takes POST', async () => {
    const res = await worker.fetch(new Request('https://getkomichi.com/api/count'), env())
    expect(res.status).toBe(405)
  })

  it('sets no cookie', async () => {
    const { db } = fakeDB()
    const res = await worker.fetch(count({ e: 'view', l: 'home' }), env({ COUNTS: db }))
    expect(res.headers.has('set-cookie')).toBe(false)
  })
})

describe('keeping 12 months', () => {
  it('keeps from the same day a year ago', () => {
    expect(firstKeptDay(new Date('2026-12-10T03:17:00Z'))).toBe('2025-12-10')
  })

  it('deletes the older rows once a day', async () => {
    const { db, runs } = fakeDB()
    const waits: Promise<unknown>[] = []
    await worker.scheduled({}, env({ COUNTS: db }), { waitUntil: (p) => void waits.push(p) })
    await Promise.all(waits)
    expect(runs).toEqual([{ sql: 'DELETE FROM counts WHERE day < ?1', values: [firstKeptDay()] }])
  })

  it('cleanUp uses the given day', async () => {
    const { db, runs } = fakeDB()
    await cleanUp(db, new Date('2027-03-01T00:00:00Z'))
    expect(runs[0].values).toEqual(['2026-03-01'])
  })
})
