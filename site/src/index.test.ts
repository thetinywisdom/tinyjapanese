// @vitest-environment node
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { LEVELS, parseSignup, saveSignup, type Database, type Env } from './index'

const assets = { fetch: vi.fn(async () => new Response('page')) }

/** A real SQLite database with the site's migrations, behind the part of D1 the Worker uses. */
function database() {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync(new URL('../migrations/0001_signups.sql', import.meta.url), 'utf8'))
  const db: Database = {
    prepare: (sql) => ({ bind: (...values) => ({ run: async () => sqlite.prepare(sql).run(...(values as string[])) }) }),
  }
  const rows = () => sqlite.prepare('SELECT * FROM signups ORDER BY id').all() as Record<string, string | null>[]
  return { db, rows, sqlite }
}

let data: ReturnType<typeof database>
beforeEach(() => {
  data = database()
})

function env(extra: Partial<Env> = {}): Env {
  return { ASSETS: assets, DB: data.db, ...extra }
}

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('https://getkomichi.com/api/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://getkomichi.com', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('parseSignup', () => {
  it('accepts an email and a level, trimming the email', () => {
    expect(parseSignup('{"email":" a@b.co ","level":2}')).toEqual({ email: 'a@b.co', level: 2, trap: false })
  })

  it.each([
    ['not json', 'nope'],
    ['no email', '{"level":1}'],
    ['a bad email', '{"email":"a@b","level":1}'],
    ['an email with spaces', '{"email":"a b@c.de","level":1}'],
    ['no level', '{"email":"a@b.co"}'],
    ['a level off the list', `{"email":"a@b.co","level":${LEVELS.length}}`],
    ['a level that is not whole', '{"email":"a@b.co","level":1.5}'],
    ['a body that is too long', JSON.stringify({ email: 'a@b.co', level: 1, pad: 'x'.repeat(3000) })],
  ])('refuses %s', (_, raw) => {
    expect(parseSignup(raw)).toBeNull()
  })
})

describe('saveSignup', () => {
  it('saves the email, the level as the page words it, and a token', async () => {
    await saveSignup(data.db, { email: 'a@b.co', level: 2 }, new Date('2026-12-08T10:00:00Z'))
    const [row] = data.rows()
    expect(row).toMatchObject({ email: 'a@b.co', level: 'Know some kanji', created_at: '2026-12-08T10:00:00.000Z', unsubscribed_at: null })
    expect(row.token).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('keeps one row for an email that signs up again, with the new level and the first token', async () => {
    await saveSignup(data.db, { email: 'a@b.co', level: 0 }, new Date('2026-12-08T10:00:00Z'))
    const first = data.rows()[0]
    await saveSignup(data.db, { email: 'A@B.co', level: 3 }, new Date('2026-12-09T10:00:00Z'))
    const rows = data.rows()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      level: 'Studying for a JLPT level',
      token: first.token,
      created_at: '2026-12-08T10:00:00.000Z',
      updated_at: '2026-12-09T10:00:00.000Z',
    })
  })

  it('puts someone who unsubscribed back on the list when they sign up again', async () => {
    await saveSignup(data.db, { email: 'a@b.co', level: 0 })
    data.sqlite.exec("UPDATE signups SET unsubscribed_at = '2026-12-08T11:00:00.000Z'")
    await saveSignup(data.db, { email: 'a@b.co', level: 0 })
    expect(data.rows()[0].unsubscribed_at).toBeNull()
  })
})

describe('POST /api/subscribe', () => {
  it('saves the sign-up and says ok', async () => {
    const res = await worker.fetch(post({ email: 'a@b.co', level: 2 }), env())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(data.rows()).toMatchObject([{ email: 'a@b.co', level: 'Know some kanji' }])
  })

  it('reports a failure when the database can’t save, without its details', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const DB: Database = { prepare: () => ({ bind: () => ({ run: async () => Promise.reject(new Error('D1 down')) }) }) }
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }), env({ DB }))
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ ok: false })
  })

  it('refuses a bad body and saves nobody', async () => {
    const res = await worker.fetch(post({ email: 'nope', level: 0 }), env())
    expect(res.status).toBe(400)
    expect(data.rows()).toHaveLength(0)
  })

  it('refuses another site’s form', async () => {
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }, { origin: 'https://example.com' }), env())
    expect(res.status).toBe(403)
    expect(data.rows()).toHaveLength(0)
  })

  it('says ok to a script that fills the hidden field, and saves nobody', async () => {
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0, website: 'http://spam' }), env())
    expect(res.status).toBe(200)
    expect(data.rows()).toHaveLength(0)
  })

  it('slows down a caller over the limit', async () => {
    const SIGNUP_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const res = await worker.fetch(post({ email: 'a@b.co', level: 0 }, { 'cf-connecting-ip': '1.2.3.4' }), env({ SIGNUP_LIMIT }))
    expect(res.status).toBe(429)
    expect(SIGNUP_LIMIT.limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
    expect(data.rows()).toHaveLength(0)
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
