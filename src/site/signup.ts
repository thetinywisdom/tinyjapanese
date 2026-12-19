/** The site's own endpoints (site/src/index.ts). */
const SIGNUP = '/api/subscribe'
const PHONE = '/api/phone'
const GIVE_UP_AFTER = 15_000
/** Shorter: they wait for nothing but the thank-you. */
const GIVE_UP_PHONE_AFTER = 6_000

export type Phone = 'iphone' | 'android'

const post = (to: string, body: unknown, giveUpAfter: number, keepalive = false) =>
  fetch(to, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(giveUpAfter),
    keepalive,
  })

/**
 * Sends an email to the list. The endpoint answers {"ok":true} only when the email is on the list, and 429 when too many
 * people sign up at once. `pass` is what sendPhone needs. `website` is the hidden field that only scripts fill.
 */
export async function sendSignup(email: string, website: string): Promise<{ state: 'joined' | 'busy' | 'failed'; pass: string }> {
  try {
    const res = await post(SIGNUP, { email, website }, GIVE_UP_AFTER)
    if (res.status === 429) return { state: 'busy', pass: '' }
    const answer = (await res.json()) as { ok?: unknown; pass?: unknown } | null
    if (res.ok && answer?.ok === true) return { state: 'joined', pass: typeof answer.pass === 'string' ? answer.pass : '' }
  } catch {
    // Offline, too slow, or a page that isn't the endpoint's answer.
  }
  return { state: 'failed', pass: '' }
}

/** Sends the phone they use. They're on the list already, so this never fails for them: it tries once more, and that's all. */
export async function sendPhone(email: string, phone: Phone, pass: string): Promise<void> {
  for (let tries = 0; tries < 2; tries++) {
    const res = await post(PHONE, { email, phone, pass }, GIVE_UP_PHONE_AFTER, true).catch(() => null)
    if (res && res.status < 500) return
  }
}

/** The phone this page is open on, from what the browser says about itself. Null on a computer or a tablet. Nothing is sent for this. */
export function ownPhone(agent = navigator.userAgent): Phone | null {
  if (/iPhone|iPod/.test(agent)) return 'iphone'
  return /Android/.test(agent) && /Mobile/.test(agent) ? 'android' : null
}
