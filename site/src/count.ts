/**
 * POST /api/count: our own visit counter. It keeps daily totals and nothing else: one row per day,
 * event and label, holding a number. No cookies, no id of any kind, no IP or user agent stored.
 * Rows older than 12 months are deleted every day (see `cleanUp`).
 */

/** The part of Cloudflare's D1 binding this uses. */
export interface CountsDB {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } }
}

/** The pages that count their visits, by the label they send. */
export const PAGES = ['home', 'credits', 'terms', 'privacy'] as const

/** The events the website may send, each with the labels it may carry. */
const EVENTS: Record<string, (label: string) => boolean> = {
  view: (l) => (PAGES as readonly string[]).includes(l),
  // The referring site's name only, never its full address.
  from: (l) => HOST.test(l),
  'signup-start': (l) => l === '',
  'signup-done': (l) => l === '',
}

// A host name: lower-case letters, digits and hyphens, in two or more dot-separated parts.
const HOST = /^(?=.{3,100}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/
const MAX_BODY = 200
const KEEP_MONTHS = 12

/** Reads and checks a count. Returns null for anything that isn't one of ours. */
export function parseCount(raw: string): { event: string; label: string } | null {
  if (raw.length > MAX_BODY) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { e, l = '' } = data as Record<string, unknown>
  if (typeof e !== 'string' || typeof l !== 'string') return null
  const check = Object.hasOwn(EVENTS, e) ? EVENTS[e] : undefined
  return check?.(l) ? { event: e, label: l } : null
}

/** Today's date in UTC, as the row's day. */
export const today = (now = new Date()) => now.toISOString().slice(0, 10)

/** Adds one to today's total for the event and label. */
export async function addCount(db: CountsDB, event: string, label: string, now = new Date()): Promise<void> {
  await db
    .prepare('INSERT INTO counts (day, event, label, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, event, label) DO UPDATE SET n = n + 1')
    .bind(today(now), event, label)
    .run()
}

/** The first day that is kept: rows before it are older than 12 months. */
export function firstKeptDay(now = new Date()): string {
  const d = new Date(now)
  d.setUTCMonth(d.getUTCMonth() - KEEP_MONTHS)
  return today(d)
}

/** Deletes the rows older than 12 months. Runs once a day. */
export async function cleanUp(db: CountsDB, now = new Date()): Promise<void> {
  await db.prepare('DELETE FROM counts WHERE day < ?1').bind(firstKeptDay(now)).run()
}

/** True when the visitor's browser asks sites not to share or sell their data (Global Privacy Control). */
export const asksNotToCount = (request: Request) => request.headers.get('sec-gpc') === '1'
