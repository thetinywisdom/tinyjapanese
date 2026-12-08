/**
 * The Komichi site on Cloudflare: the landing page (static files) and its one endpoint,
 * POST /api/subscribe, which saves a sign-up in the site's database (D1).
 */

/** The part of D1 this Worker uses. */
export interface Database {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } }
}

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  DB: Database
  /** Optional limiter; absent in tests and local runs. */
  SIGNUP_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

/** The "Where are you now?" choices, in the page's order. The page sends the index. */
export const LEVELS = ['Starting from zero', 'Know some kana', 'Know some kanji', 'Studying for a JLPT level'] as const

const MAX_BODY = 2048
// Deliberately loose: one @, no spaces, a dot in the domain.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

type Signup = { email: string; level: number }

/** Reads and checks the request body. Returns null for anything that isn't a sign-up. */
export function parseSignup(raw: string): (Signup & { trap: boolean }) | null {
  if (raw.length > MAX_BODY) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { email, level, website } = data as Record<string, unknown>
  if (typeof email !== 'string' || typeof level !== 'number') return null
  const clean = email.trim()
  if (clean.length > 254 || !EMAIL.test(clean)) return null
  if (!Number.isInteger(level) || level < 0 || level >= LEVELS.length) return null
  // "website" is a field people never see; only scripts fill it.
  return { email: clean, level, trap: typeof website === 'string' && website !== '' }
}

/**
 * Saves the sign-up. Signing up again with the same email keeps the first row, takes the new
 * level, and undoes an earlier unsubscribe: they asked to be on the list again.
 */
export async function saveSignup(db: Database, signup: Signup, now = new Date()): Promise<void> {
  const at = now.toISOString()
  await db
    .prepare(
      `INSERT INTO signups (email, level, token, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?4)
       ON CONFLICT (email) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at, unsubscribed_at = NULL`,
    )
    .bind(signup.email, LEVELS[signup.level], crypto.randomUUID(), at)
    .run()
}

async function subscribe(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false }, 405)
  // The page calls this from its own address; anything else is someone else's form.
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false }, 403)

  const signup = parseSignup(await request.text())
  if (!signup) return json({ ok: false }, 400)
  if (signup.trap) return json({ ok: true })

  if (env.SIGNUP_LIMIT) {
    const who = request.headers.get('cf-connecting-ip') ?? 'unknown'
    const { success } = await env.SIGNUP_LIMIT.limit({ key: who })
    if (!success) return json({ ok: false }, 429)
  }
  try {
    await saveSignup(env.DB, signup)
    return json({ ok: true })
  } catch {
    console.error('sign-up not saved')
    return json({ ok: false }, 502)
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/subscribe') return subscribe(request, env)
    if (pathname.startsWith('/api/')) return json({ ok: false }, 404)
    const page = await env.ASSETS.fetch(request)
    // The site is one page: an address it doesn't have leads back to it, never to a dead end.
    if (page.status === 404 && request.method === 'GET') return Response.redirect(new URL('/', request.url).href, 302)
    return page
  },
}
