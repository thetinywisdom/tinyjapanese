/**
 * The Komichi site on Cloudflare: the landing page (static files) and its one endpoint,
 * POST /api/subscribe, which adds a sign-up to Kit. The Kit key lives here as a secret,
 * never in the page.
 */

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Secret: a Kit V4 API key. */
  KIT_API_KEY?: string
  /** Optional Kit form to add each sign-up to (it sends the form's own emails). */
  KIT_FORM_ID?: string
  /** Optional limiter; absent in tests and local runs. */
  SIGNUP_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

/** The "Where are you now?" choices, in the page's order. The page sends the index. */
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

async function kit(env: Env, path: string, body: unknown): Promise<Response> {
  return fetch(KIT + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Kit-Api-Key': env.KIT_API_KEY ?? '' },
    body: JSON.stringify(body),
  })
}

/** Adds the sign-up to Kit. True when Kit has the subscriber. */
export async function addToKit(env: Env, signup: Signup, referrer: string): Promise<boolean> {
  const created = await kit(env, '/subscribers', {
    email_address: signup.email,
    fields: { [LEVEL_FIELD]: LEVELS[signup.level] },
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
  if (!env.KIT_API_KEY) {
    console.error('KIT_API_KEY is not set')
    return json({ ok: false }, 503)
  }
  try {
    const ok = await addToKit(env, signup, new URL(request.url).origin + '/')
    return ok ? json({ ok: true }) : json({ ok: false }, 502)
  } catch {
    console.error('kit unreachable')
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
