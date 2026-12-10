import { count } from './count'

/**
 * Sends a sign-up from the landing page to the site's endpoint (see site/src/index.ts).
 * `level` is the index of the "Where are you now?" choice; `source` is the form it came from.
 */
export async function sendSignup(
  email: string,
  level: number,
  url: string | undefined = import.meta.env.VITE_SIGNUP_URL,
  source?: 'check' | 'price' | 'join',
): Promise<boolean> {
  // A build with no endpoint can't take sign-ups, and must not say it did.
  if (!url) return false
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(source ? { email, level, source } : { email, level }),
    })
    if (res.ok) count('signup-done')
    return res.ok
  } catch {
    return false
  }
}
