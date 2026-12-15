/** The site's own endpoint (site/src/index.ts). It answers {"ok":true} only when the email is on the list. */
const ENDPOINT = '/api/subscribe'
const GIVE_UP_AFTER = 15_000

/** Sends an email to the list. `website` is the hidden field that only scripts fill. True when it's on the list. */
export async function sendSignup(email: string, website: string): Promise<boolean> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, website }),
      signal: AbortSignal.timeout(GIVE_UP_AFTER),
    })
    const answer: unknown = await res.json()
    return res.ok && typeof answer === 'object' && answer !== null && 'ok' in answer && answer.ok === true
  } catch {
    return false
  }
}
