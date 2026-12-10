import { count } from './count'

type Source = 'check' | 'price' | 'join'

async function post(url: string, body: unknown): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return res.ok
  } catch {
    return false
  }
}

/**
 * Sends a sign-up from the landing page to the site's endpoint (see site/src/index.ts).
 * `level` is the index of the level choice, or null when the person hasn't said yet; `source` is the form it came from.
 */
export async function sendSignup(
  email: string,
  level: number | null,
  url: string | undefined = import.meta.env.VITE_SIGNUP_URL,
  source?: Source,
): Promise<boolean> {
  // A build with no endpoint can't take sign-ups, and must not say it did.
  if (!url) return false
  const ok = await post(url, { email, ...(level != null ? { level } : {}), ...(source ? { source } : {}) })
  if (ok) count('signup-done')
  return ok
}

/** True when this build can save the optional level answer, so the page only asks when it can. */
export const canSendLevel = (url: string | undefined = import.meta.env.VITE_LEVEL_URL) => !!url

/** Sends the optional level answer for an email that has just joined the list. */
export async function sendLevel(email: string, level: number, url: string | undefined = import.meta.env.VITE_LEVEL_URL): Promise<boolean> {
  if (!url) return false
  return post(url, { email, level })
}
