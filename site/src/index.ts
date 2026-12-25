/**
 * The Komichi site on Cloudflare: the landing page (static files) and its 3 endpoints. POST /api/subscribe adds a
 * sign-up to Kit. POST /api/phone then adds a tag for the phone that person uses. The Kit key lives here as a secret,
 * never in the page. POST /api/feedback emails a message from the apps' feedback form (feedback.ts).
 */

import { cleanEmail } from './email.ts'
import { feedbackMail, parseFeedback } from './feedback.ts'
import { givePass, passFits } from './pass.ts'

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Secret: a Kit V4 API key. */
  KIT_API_KEY?: string
  /** Optional limiters; absent in tests and local runs. Answers have their own, so they never use up sign-ups. */
  SIGNUP_LIMIT?: Limit
  PHONE_LIMIT?: Limit
  /** Feedback from the apps: 3 a minute from one address, and 30 a minute from everyone together. */
  FEEDBACK_LIMIT?: Limit
  FEEDBACK_ALL_LIMIT?: Limit
  /** Cloudflare's email binding. It sends only to verified addresses in the account, for free. */
  FEEDBACK_MAIL?: { send(message: ReturnType<typeof feedbackMail>): Promise<unknown> }
  /** Secret: the support inbox's address, a verified destination in Email Routing. Never in this repo. */
  FEEDBACK_TO?: string
}
type Limit = { limit(options: { key: string }): Promise<{ success: boolean }> }
/** What the Worker may still do after its answer. Cloudflare gives it 30 seconds. */
type After = { waitUntil(work: Promise<unknown>): void }

/** The site's address, and the one it had before the name changed. */
const ADDRESS = 'nobimichi.com'
const FIRST_ADDRESS = 'getkomichi.com'
/**
 * How the first address leads to the new one: for now (302) in the first week, so the site can go back to getkomichi.com.
 * Browsers remember a 301, and would keep sending people to nobimichi.com. After that week, 301: for good.
 */
export const MOVED = 302
const KIT = 'https://api.kit.com/v4'
const MAX_BODY = 2048

/** The tags in Kit. Don't rename them there: the Worker would make new ones. */
const TAGS = { iphone: 'iPhone', android: 'Android' } as const
export type Phone = keyof typeof TAGS
/** The second and last try for a tag. With 2 calls of at most 4 seconds before and after it, it fits in the 30 seconds. */
const TRY_AGAIN_AFTER = 10_000
const KIT_ANSWERS_WITHIN = 4_000

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/** The request body as an object, with its email checked. Null for anything else. */
function parse(raw: string): { email: string; rest: Record<string, unknown> } | null {
  if (raw.length > MAX_BODY) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { email, ...rest } = data as Record<string, unknown>
  const clean = typeof email === 'string' ? cleanEmail(email) : null
  return clean ? { email: clean, rest } : null
}

/** Reads and checks a sign-up. Only the email is kept. */
export function parseSignup(raw: string): { email: string; trap: boolean } | null {
  const body = parse(raw)
  if (!body) return null
  const { website } = body.rest
  // "website" is a field people never see; only scripts fill it.
  return { email: body.email, trap: typeof website === 'string' && website !== '' }
}

/** Reads and checks the answer to "Which phone do you use?". */
export function parsePhone(raw: string): { email: string; phone: Phone; pass: string } | null {
  const body = parse(raw)
  if (!body) return null
  const { phone, pass } = body.rest
  if ((phone !== 'iphone' && phone !== 'android') || typeof pass !== 'string') return null
  return { email: body.email, phone, pass }
}

const toKit = (env: Env, path: string, body: unknown, signal?: AbortSignal) =>
  fetch(`${KIT}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Kit-Api-Key': env.KIT_API_KEY ?? '' },
    body: JSON.stringify(body),
    signal,
  })

/**
 * Adds the email to Kit. The answer is Kit's status: 429 when it gets more than 120 sign-ups a minute. Nobody is added to a Kit form: a form can send a
 * confirmation email, and the page says a sign-up sends none.
 */
export async function addToKit(env: Env, email: string): Promise<{ ok: boolean; status: number }> {
  const created = await toKit(env, '/subscribers', { email_address: email })
  if (!created.ok) console.error('kit subscribers', created.status)
  return { ok: created.ok, status: created.status }
}

/** The tags' numbers in Kit, kept for as long as this copy of the Worker runs. */
const tagIds = new Map<Phone, number>()
export const forgetTags = () => tagIds.clear()

/** Adds the tag for this phone to someone on the list. Kit answers with the tag that's there when the name exists, and an email that has the tag keeps it. */
async function addTag(env: Env, email: string, phone: Phone): Promise<void> {
  const call = async (path: string, body: unknown) => {
    const res = await toKit(env, path, body, AbortSignal.timeout(KIT_ANSWERS_WITHIN))
    if (!res.ok) throw new Error(String(res.status))
    return res
  }
  try {
    let id = tagIds.get(phone)
    if (id === undefined) {
      const { tag } = await (await call('/tags', { name: TAGS[phone] })).json() as { tag: { id: number } }
      tagIds.set(phone, (id = tag.id))
    }
    await call(`/tags/${id}/subscribers`, { email_address: email })
  } catch (error) {
    // Someone may have deleted the tag in Kit. The next try asks for it again.
    tagIds.delete(phone)
    throw error
  }
}

async function tagWithOneMoreTry(env: Env, email: string, phone: Phone): Promise<void> {
  try {
    await addTag(env, email, phone)
  } catch {
    await new Promise((later) => setTimeout(later, TRY_AGAIN_AFTER))
    // Never the email in the log.
    await addTag(env, email, phone).catch((error: unknown) => console.error('kit tag', phone, error instanceof Error ? error.message : 'failed'))
  }
}

/** Only a POST from the page's own address goes on; anything else is someone else's form. */
function refuse(request: Request): Response | null {
  if (request.method !== 'POST') return json({ ok: false }, 405)
  const origin = request.headers.get('origin')
  return origin && origin !== new URL(request.url).origin ? json({ ok: false }, 403) : null
}

async function tooMany(request: Request, limiter: Limit | undefined): Promise<boolean> {
  return !!limiter && !(await limiter.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })).success
}

/** The answer comes after the sign-up, so it can never cost an email. It's saved after the Worker's own answer: nobody waits for it. */
async function savePhone(request: Request, env: Env, after: After): Promise<Response> {
  const refused = refuse(request)
  if (refused) return refused
  const answer = parsePhone(await request.text())
  if (!answer) return json({ ok: false }, 400)
  if (await tooMany(request, env.PHONE_LIMIT)) return json({ ok: false }, 429)
  if (!env.KIT_API_KEY) {
    console.error('KIT_API_KEY is not set')
    return json({ ok: false }, 503)
  }
  if (!(await passFits(env.KIT_API_KEY, answer.email, answer.pass))) return json({ ok: false }, 403)
  after.waitUntil(tagWithOneMoreTry(env, answer.email, answer.phone))
  return json({ ok: true })
}

async function subscribe(request: Request, env: Env): Promise<Response> {
  const refused = refuse(request)
  if (refused) return refused

  const signup = parseSignup(await request.text())
  if (!signup) return json({ ok: false }, 400)
  if (signup.trap) return json({ ok: true })

  if (await tooMany(request, env.SIGNUP_LIMIT)) return json({ ok: false }, 429)
  if (!env.KIT_API_KEY) {
    console.error('KIT_API_KEY is not set')
    return json({ ok: false }, 503)
  }
  try {
    const { ok, status } = await addToKit(env, signup.email)
    // 429 here means the same as our own limit: too many sign-ups at once. The page then says so.
    // The same answer for a new email and one that's on the list already, so nobody can find out who is.
    return ok ? json({ ok: true, pass: await givePass(env.KIT_API_KEY, signup.email) }) : json({ ok: false }, status === 429 ? 429 : 502)
  } catch {
    console.error('kit unreachable')
    return json({ ok: false }, 502)
  }
}

/** The feedback form in the apps. The apps send no Origin, and a web page always does: one with it is refused. */
async function feedback(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'invalid' }, 405)
  if (request.headers.has('origin')) return json({ error: 'invalid' }, 403)
  if (Number(request.headers.get('content-length') ?? 0) > 8192) return json({ error: 'invalid' }, 400)
  const parsed = parseFeedback(await request.text())
  if (!parsed.ok) return json({ error: parsed.error }, 400)
  if ((await tooMany(request, env.FEEDBACK_LIMIT)) || (env.FEEDBACK_ALL_LIMIT && !(await env.FEEDBACK_ALL_LIMIT.limit({ key: 'all' })).success)) {
    return json({ error: 'busy' }, 429)
  }
  if (!env.FEEDBACK_MAIL || !env.FEEDBACK_TO) {
    console.error('feedback mail is not set up')
    return json({ error: 'unavailable' }, 503)
  }
  try {
    await env.FEEDBACK_MAIL.send(feedbackMail(parsed.feedback, env.FEEDBACK_TO))
    return json({ ok: true })
  } catch (error) {
    // Only Cloudflare's code, never the text or an address.
    console.error('feedback mail', error instanceof Error && 'code' in error ? String(error.code) : 'failed')
    return json({ error: 'unavailable' }, 503)
  }
}

export default {
  async fetch(request: Request, env: Env, after: After = { waitUntil: () => {} }): Promise<Response> {
    const { hostname, pathname, search } = new URL(request.url)
    // The first address leads to the same page on the new one. Not the endpoints: pages opened there still send their sign-ups there.
    if (hostname === FIRST_ADDRESS && !pathname.startsWith('/api/')) return Response.redirect(`https://${ADDRESS}${pathname}${search}`, MOVED)
    if (pathname === '/api/subscribe') return subscribe(request, env)
    if (pathname === '/api/phone') return savePhone(request, env, after)
    if (pathname === '/api/feedback') return feedback(request, env)
    if (pathname.startsWith('/api/')) return json({ ok: false }, 404)
    const page = await env.ASSETS.fetch(request)
    // An address the site doesn’t have leads to its first page, never to a dead end.
    if (page.status === 404 && request.method === 'GET') return Response.redirect(new URL('/', request.url).href, 302)
    return page
  },
}
