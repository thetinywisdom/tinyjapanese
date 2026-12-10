/**
 * The Komichi site on Cloudflare: the landing page (static files) and two endpoints.
 * POST /api/subscribe adds a sign-up to Kit; the Kit key lives here as a secret, never in the page.
 * POST /api/level saves the optional "How much Japanese do you know now?" answer for someone already on the list.
 * POST /api/count adds one to a daily total (see count.ts).
 */

import { addCount, asksNotToCount, cleanUp, parseCount, type CountsDB } from './count'

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Secret: a Kit V4 API key. */
  KIT_API_KEY?: string
  /** Optional Kit form to add each sign-up to (it sends the form's own emails). */
  KIT_FORM_ID?: string
  /** Optional key of a Kit custom field for which form a sign-up came from. Set it only once the field exists in Kit. */
  KIT_SOURCE_FIELD?: string
  /** Optional limiter; absent in tests and local runs. */
  SIGNUP_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
  /** The daily totals (D1). Absent in tests and local runs. */
  COUNTS?: CountsDB
  /** Optional limiter for counts, so one caller can't run up the totals. Its key is never stored. */
  COUNT_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

/** The level choices, in the page's order. The page sends the index; Kit keeps these words. */
export const LEVELS = ['Starting from zero', 'I can read kana', 'Beginner, about N5–N4', 'Intermediate, about N3', 'Advanced, about N2–N1'] as const

/** The key of the Kit custom field that holds the choice. */
export const LEVEL_FIELD = 'level'

const KIT = 'https://api.kit.com/v4'
const MAX_BODY = 2048
// Deliberately loose: one @, no spaces, a dot in the domain. Kit does the real check.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/** Which form on the page a sign-up came from: the level check, the price card, or the closing band. */
export const SOURCES = ['check', 'price', 'join'] as const
type Source = (typeof SOURCES)[number]

/** `level` is null when the person hasn't said yet: the price card and the closing band sign up first and ask after. */
type Signup = { email: string; level: number | null; source: Source | null }

function readBody(raw: string): Record<string, unknown> | null {
  if (raw.length > MAX_BODY) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : null
}

const cleanEmail = (email: unknown): string | null => {
  if (typeof email !== 'string') return null
  const clean = email.trim()
  return clean.length <= 254 && EMAIL.test(clean) ? clean : null
}

const isLevel = (level: unknown): level is number => typeof level === 'number' && Number.isInteger(level) && level >= 0 && level < LEVELS.length

/** Reads and checks the request body. Returns null for anything that isn't a sign-up. */
export function parseSignup(raw: string): (Signup & { trap: boolean }) | null {
  const data = readBody(raw)
  if (!data) return null
  const { email, level, website, source } = data
  const clean = cleanEmail(email)
  if (!clean) return null
  if (level != null && !isLevel(level)) return null
  // "website" is a field people never see; only scripts fill it.
  // An unknown source is dropped, never refused: it only tells us which form works best.
  const from = SOURCES.find((s) => s === source) ?? null
  return { email: clean, level: level ?? null, source: from, trap: typeof website === 'string' && website !== '' }
}

/** Reads the optional level answer: an email that's already on the list, and a level. */
export function parseLevel(raw: string): { email: string; level: number } | null {
  const data = readBody(raw)
  if (!data) return null
  const email = cleanEmail(data.email)
  return email && isLevel(data.level) ? { email, level: data.level } : null
}

async function kit(env: Env, path: string, body?: unknown, method = 'POST'): Promise<Response> {
  return fetch(KIT + path, {
    method,
    headers: { 'content-type': 'application/json', 'X-Kit-Api-Key': env.KIT_API_KEY ?? '' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}

/** Adds the sign-up to Kit. True when Kit has the subscriber. */
export async function addToKit(env: Env, signup: Signup, referrer: string): Promise<boolean> {
  const created = await kit(env, '/subscribers', {
    email_address: signup.email,
    fields: {
      ...(signup.level != null ? { [LEVEL_FIELD]: LEVELS[signup.level] } : {}),
      ...(env.KIT_SOURCE_FIELD && signup.source ? { [env.KIT_SOURCE_FIELD]: signup.source } : {}),
    },
  })
  if (!created.ok) {
    console.error('kit subscribers', created.status)
    return false
  }
  if (env.KIT_FORM_ID) {
    const added = await kit(env, `/forms/${env.KIT_FORM_ID}/subscribers`, { email_address: signup.email, referrer })
    if (!added.ok) {
      console.error('kit form', added.status)
      return false
    }
  }
  return true
}

/**
 * Saves the level for someone already on the list. 'saved', 'missing' when Kit has no such email, or 'failed'.
 * It only changes the level field: it never adds a subscriber or adds anyone to the form, so it can't send Kit's emails.
 */
export async function saveLevel(env: Env, email: string, level: number): Promise<'saved' | 'missing' | 'failed'> {
  // status=all also finds people who haven't confirmed their address yet.
  const found = await kit(env, `/subscribers?email_address=${encodeURIComponent(email)}&status=all`, undefined, 'GET')
  if (!found.ok) {
    console.error('kit find', found.status)
    return 'failed'
  }
  const { subscribers } = (await found.json()) as { subscribers?: { id: number }[] }
  const id = subscribers?.[0]?.id
  if (id == null) return 'missing'
  const updated = await kit(env, `/subscribers/${id}`, { email_address: email, fields: { [LEVEL_FIELD]: LEVELS[level] } }, 'PUT')
  if (!updated.ok) {
    console.error('kit update', updated.status)
    return 'failed'
  }
  return 'saved'
}

/** The checks both endpoints make before they call Kit. Returns a response to send back, or null to go on. */
async function refuse(request: Request): Promise<Response | null> {
  if (request.method !== 'POST') return json({ ok: false }, 405)
  // The page calls this from its own address; anything else is someone else's form.
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false }, 403)
  return null
}

async function limited(request: Request, env: Env): Promise<Response | null> {
  if (env.SIGNUP_LIMIT) {
    const who = request.headers.get('cf-connecting-ip') ?? 'unknown'
    const { success } = await env.SIGNUP_LIMIT.limit({ key: who })
    if (!success) return json({ ok: false }, 429)
  }
  if (!env.KIT_API_KEY) {
    console.error('KIT_API_KEY is not set')
    return json({ ok: false }, 503)
  }
  return null
}

async function level(request: Request, env: Env): Promise<Response> {
  const no = await refuse(request)
  if (no) return no
  const answer = parseLevel(await request.text())
  if (!answer) return json({ ok: false }, 400)
  const stop = await limited(request, env)
  if (stop) return stop
  try {
    const result = await saveLevel(env, answer.email, answer.level)
    return result === 'saved' ? json({ ok: true }) : json({ ok: false }, result === 'missing' ? 404 : 502)
  } catch {
    console.error('kit unreachable')
    return json({ ok: false }, 502)
  }
}

async function subscribe(request: Request, env: Env): Promise<Response> {
  const no = await refuse(request)
  if (no) return no

  const signup = parseSignup(await request.text())
  if (!signup) return json({ ok: false }, 400)
  if (signup.trap) return json({ ok: true })

  const stop = await limited(request, env)
  if (stop) return stop
  try {
    const ok = await addToKit(env, signup, new URL(request.url).origin + '/')
    return ok ? json({ ok: true }) : json({ ok: false }, 502)
  } catch {
    console.error('kit unreachable')
    return json({ ok: false }, 502)
  }
}

/** Nothing to say back: a count either happened or didn't, and the page doesn't wait for it. */
const done = (status = 204) => new Response(null, { status, headers: { 'cache-control': 'no-store' } })

async function count(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return done(405)
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return done(403)
  // The page doesn't send a count when the browser asks sites not to; this holds even if it did.
  if (asksNotToCount(request)) return done()

  const c = parseCount(await request.text())
  if (!c) return done(400)
  if (env.COUNT_LIMIT) {
    const { success } = await env.COUNT_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
    if (!success) return done(429)
  }
  if (!env.COUNTS) return done(503)
  try {
    await addCount(env.COUNTS, c.event, c.label)
    return done()
  } catch {
    console.error('count failed')
    return done(500)
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/subscribe') return subscribe(request, env)
    if (pathname === '/api/level') return level(request, env)
    if (pathname === '/api/count') return count(request, env)
    if (pathname.startsWith('/api/')) return json({ ok: false }, 404)
    const page = await env.ASSETS.fetch(request)
    // The site is one page: an address it doesn't have leads back to it, never to a dead end.
    if (page.status === 404 && request.method === 'GET') return Response.redirect(new URL('/', request.url).href, 302)
    return page
  },
  /** Once a day: deletes the totals older than 12 months. */
  async scheduled(_event: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }): Promise<void> {
    if (env.COUNTS) ctx.waitUntil(cleanUp(env.COUNTS))
  },
}
