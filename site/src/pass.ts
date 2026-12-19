/**
 * The pass a sign-up gives to the page: this email has just joined, so the answer to "Which phone do you use?" may be
 * saved for it. It holds only the time it ends and a signature, so it says nothing about the list. The page keeps it in
 * memory: no cookie, nothing stored.
 */
const DAY = 24 * 60 * 60 * 1000

const bytes = (text: string) => new TextEncoder().encode(text)
const what = (email: string, ends: string) => bytes(`komichi phone answer\n${ends}\n${email}`)
/** Made from the Kit key, so there's no second secret to set. */
const signingKey = (secret: string, use: 'sign' | 'verify') => crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [use])

const toText = (signature: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromText = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export async function givePass(secret: string, email: string): Promise<string> {
  const ends = (Date.now() + DAY).toString(36)
  return `${ends}.${toText(await crypto.subtle.sign('HMAC', await signingKey(secret, 'sign'), what(email, ends)))}`
}

export async function passFits(secret: string, email: string, pass: string): Promise<boolean> {
  const [, ends, signature] = /^([0-9a-z]{1,11})\.([\w-]{43})$/.exec(pass) ?? []
  if (!ends || !signature || parseInt(ends, 36) < Date.now()) return false
  return crypto.subtle.verify('HMAC', await signingKey(secret, 'verify'), fromText(signature), what(email, ends))
}
