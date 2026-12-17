/**
 * The Komichi site on Cloudflare: the landing page (static files) and its one endpoint,
 * POST /api/subscribe, which adds a sign-up to Kit. The Kit key lives here as a secret,
 * never in the page.
 */

import { cleanEmail } from './email.ts'

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Secret: a Kit V4 API key. */
  KIT_API_KEY?: string
  /** Optional limiter; absent in tests and local runs. */
  SIGNUP_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const KIT = 'https://api.kit.com/v4'
const MAX_BODY = 2048

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/** Reads and checks the request body. Returns null for anything that isn't a sign-up. Only the email is kept. */
export function parseSignup(raw: string): { email: string; trap: boolean } | null {
  if (raw.length > MAX_BODY) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { email, website } = data as Record<string, unknown>
  if (typeof email !== 'string') return null
  const clean = cleanEmail(email)
  if (!clean) return null
  // "website" is a field people never see; only scripts fill it.
  return { email: clean, trap: typeof website === 'string' && website !== '' }
}

/**
 * Adds the email to Kit. The answer is Kit's status: 429 when it gets more than 120 sign-ups a minute. Nobody is added to a Kit form: a form can send a
 * confirmation email, and the page says a sign-up sends none.
 */
export async function addToKit(env: Env, email: string): Promise<{ ok: boolean; status: number }> {
  const created = await fetch(`${KIT}/subscribers`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Kit-Api-Key': env.KIT_API_KEY ?? '' },
    body: JSON.stringify({ email_address: email }),
  })
  if (!created.ok) console.error('kit subscribers', created.status)
  return { ok: created.ok, status: created.status }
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
    const { ok, status } = await addToKit(env, signup.email)
    // 429 here means the same as our own limit: too many sign-ups at once. The page then says so.
    return ok ? json({ ok: true }) : json({ ok: false }, status === 429 ? 429 : 502)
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
    // An address the site doesn’t have leads to its first page, never to a dead end.
    if (page.status === 404 && request.method === 'GET') return Response.redirect(new URL('/', request.url).href, 302)
    return page
  },
}
