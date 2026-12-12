/**
 * Checks for the sign-up forms, run before anything is sent.
 * The Worker (site/src/index.ts) does the same loose check, so an address that passes here isn't turned away there.
 */

/** The Worker's check: one @, no spaces, a dot in the domain. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** What's wrong with an address: nothing (null), it's missing or malformed ('empty'), or there's no dot after the @ ('dot'). */
export function emailProblem(raw: string, valid = true): 'empty' | 'dot' | null {
  const v = raw.trim()
  if (!v || !v.includes('@')) return 'empty'
  if (!v.slice(v.lastIndexOf('@') + 1).includes('.') && v.lastIndexOf('@') < v.length - 1) return 'dot'
  if (!valid || !EMAIL.test(v)) return 'empty'
  return null
}

/** Mail services people sign up with most. A domain on this list is never "corrected". */
const DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.jp',
  'yahoo.co.uk',
  'hotmail.com',
  'hotmail.co.uk',
  'outlook.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'gmx.com',
  'gmx.de',
  'mail.com',
  'docomo.ne.jp',
  'ezweb.ne.jp',
  'softbank.ne.jp',
  'i.softbank.jp',
  'naver.com',
  'qq.com',
]

/** Edit distance, counting a swap of two neighbouring letters as one edit (gmial → gmail). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

/**
 * A likely fix for a mistyped mail service (name@gmial.com → name@gmail.com), or null.
 * Only suggests when one known domain is clearly closest, so a real address is rarely second-guessed.
 */
export function suggestEmail(raw: string): string | null {
  const v = raw.trim()
  const at = v.lastIndexOf('@')
  if (at < 1) return null
  const domain = v.slice(at + 1).toLowerCase()
  if (!domain || DOMAINS.includes(domain)) return null
  const reach = domain.length < 9 ? 1 : 2
  let best: string | null = null
  let bestD = Infinity
  let tie = false
  for (const known of DOMAINS) {
    const dd = distance(domain, known)
    if (dd < bestD) [best, bestD, tie] = [known, dd, false]
    else if (dd === bestD) tie = true
  }
  if (!best || bestD > reach || tie) return null
  return v.slice(0, at + 1) + best
}
