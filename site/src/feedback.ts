/**
 * POST /api/feedback: the feedback form in the apps. The Worker checks the message and emails it, as plain text, to the
 * support inbox. Nothing is stored. The inbox's address is a secret (FEEDBACK_TO), never in this repo.
 */

import { cleanEmail } from './email.ts'

export type Platform = 'ios' | 'android'
export type Feedback = { text: string; email: string | null; app: string; build: string; platform: Platform }
export type FeedbackError = 'text' | 'email' | 'invalid'

const MAX_BODY = 8192
const MAX_TEXT = 2000
const FIELDS = new Set(['text', 'email', 'app', 'build', 'platform'])
const VERSION = /^\d+(\.\d+)*$/
const BUILD = /^\d{1,6}$/
const PHONE: Record<Platform, string> = { ios: 'iPhone', android: 'Android' }
export const FEEDBACK_FROM = 'feedback@nobimichi.com'

/** Line breaks and tabs stay; every other control character goes. */
function cleanText(raw: string): string {
  return raw.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim()
}

export function parseFeedback(raw: string): { ok: true; feedback: Feedback } | { ok: false; error: FeedbackError } {
  const invalid = { ok: false, error: 'invalid' } as const
  if (new TextEncoder().encode(raw).length > MAX_BODY) return invalid
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return invalid
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return invalid
  const body = data as Record<string, unknown>
  if (Object.keys(body).some((key) => !FIELDS.has(key))) return invalid
  const { text, email, app, build, platform } = body
  if (typeof text !== 'string') return invalid
  if (email !== undefined && typeof email !== 'string') return invalid
  if (typeof app !== 'string' || app.length > 20 || !VERSION.test(app)) return invalid
  if (typeof build !== 'string' || !BUILD.test(build)) return invalid
  if (platform !== 'ios' && platform !== 'android') return invalid

  const clean = cleanText(text)
  // Counted in code points, so a Japanese character or an emoji is one.
  const length = [...clean].length
  if (length === 0 || length > MAX_TEXT) return { ok: false, error: 'text' }

  let address: string | null = null
  if (email !== undefined && email.trim() !== '') {
    address = cleanEmail(email)
    if (!address) return { ok: false, error: 'email' }
  }
  return { ok: true, feedback: { text: clean, email: address, app, build, platform } }
}

/**
 * The email. Nothing the learner wrote goes in the subject or a header. No Reply-To: a reply from the inbox would show
 * its private address, so the learner's address is only in the text.
 */
export function feedbackMail(feedback: Feedback, to: string) {
  const app = `Nobimichi ${feedback.app} (${feedback.build}) on ${PHONE[feedback.platform]}`
  return {
    from: FEEDBACK_FROM,
    to,
    subject: `Feedback: ${app}`,
    text: `${feedback.text}\n\nEmail: ${feedback.email ?? 'none given'}\nApp: ${app}\n\nDon’t reply from this inbox. It shows your private address.\n`,
  }
}
