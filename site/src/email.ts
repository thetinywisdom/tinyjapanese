// Deliberately loose: one @, no spaces, and a domain with an ending of 2 letters or more. Kit does the real check.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** The email without spaces around it, or null when it doesn't look complete. The page and the endpoint use the same check. */
export function cleanEmail(raw: string): string | null {
  const email = raw.trim()
  return email.length <= 254 && EMAIL.test(email) ? email : null
}
