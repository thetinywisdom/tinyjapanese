// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from './index'
import { feedbackMail, parseFeedback } from './feedback'

const assets = { fetch: vi.fn(async () => new Response('page')) }
const TO = 'inbox@example.com'
const ok = { success: true }

/** A pretend mail binding: it keeps what it was asked to send, and throws when told to. */
function mailbox(fails = false) {
  const sent: Record<string, unknown>[] = []
  return {
    sent,
    send: vi.fn(async (message: Record<string, unknown>) => {
      if (fails) throw Object.assign(new Error('nope'), { code: 'E_INTERNAL' })
      sent.push(message)
      return { messageId: 'x' }
    }),
  }
}

function env(extra: Partial<Env> = {}): Env {
  return {
    ASSETS: assets,
    FEEDBACK_MAIL: mailbox(),
    FEEDBACK_TO: TO,
    FEEDBACK_LIMIT: { limit: vi.fn(async () => ok) },
    FEEDBACK_ALL_LIMIT: { limit: vi.fn(async () => ok) },
    ...extra,
  }
}

const good = { text: 'The furigana on 今日 overlaps on my phone.', email: 'learner@example.com', app: '0.1', build: '11', platform: 'ios' }

function post(body: unknown, headers: Record<string, string> = {}, method = 'POST'): Request {
  return new Request('https://nobimichi.com/api/feedback', {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  })
}

async function answer(res: Response) {
  return { status: res.status, body: await res.json(), cache: res.headers.get('cache-control') }
}

afterEach(() => vi.restoreAllMocks())

describe('parseFeedback', () => {
  it('reads a message with every field', () => {
    expect(parseFeedback(JSON.stringify(good))).toEqual({
      ok: true,
      feedback: { text: good.text, email: 'learner@example.com', app: '0.1', build: '11', platform: 'ios' },
    })
  })

  it.each([
    ['left out', {}],
    ['empty', { email: '' }],
  ])('takes no email when it is %s', (_, extra) => {
    const { email: _email, ...rest } = good
    expect(parseFeedback(JSON.stringify({ ...rest, ...extra }))).toMatchObject({ ok: true, feedback: { email: null } })
  })

  it('trims the text, keeps line breaks and tabs, and removes other control characters', () => {
    const r = parseFeedback(JSON.stringify({ ...good, text: '  one\r\ntwo\tthree\u0007\u001b  ' }))
    expect(r).toMatchObject({ ok: true, feedback: { text: 'one\ntwo\tthree' } })
  })

  it('counts characters, not bytes: 2,000 Japanese characters fit, 2,001 don’t', () => {
    expect(parseFeedback(JSON.stringify({ ...good, text: '今'.repeat(2000) }))).toMatchObject({ ok: true })
    expect(parseFeedback(JSON.stringify({ ...good, text: '今'.repeat(2001) }))).toEqual({ ok: false, error: 'text' })
  })

  it('counts an emoji as one character', () => {
    expect(parseFeedback(JSON.stringify({ ...good, text: '😀'.repeat(2000) }))).toMatchObject({ ok: true })
  })

  it.each([
    ['empty', ''],
    ['only spaces', '   \n '],
    ['only control characters', '\u0007'],
    ['too long', 'x'.repeat(2001)],
  ])('refuses a text that is %s', (_, text) => {
    expect(parseFeedback(JSON.stringify({ ...good, text }))).toEqual({ ok: false, error: 'text' })
  })

  it.each([
    ['not an address', 'learner'],
    ['an address with a space', 'a b@c.de'],
    ['too long', `${'a'.repeat(250)}@b.co`],
  ])('refuses an email that is %s', (_, email) => {
    expect(parseFeedback(JSON.stringify({ ...good, email }))).toEqual({ ok: false, error: 'email' })
  })

  it.each([
    ['not JSON', 'nope'],
    ['a list', '[]'],
    ['null', 'null'],
    ['a text that isn’t a string', JSON.stringify({ ...good, text: 5 })],
    ['no text', JSON.stringify({ ...good, text: undefined })],
    ['an email that isn’t a string', JSON.stringify({ ...good, email: 5 })],
    ['no app version', JSON.stringify({ ...good, app: undefined })],
    ['an app version with letters', JSON.stringify({ ...good, app: '0.1b' })],
    ['an app version that ends in a dot', JSON.stringify({ ...good, app: '0.' })],
    ['an app version over 20 characters', JSON.stringify({ ...good, app: '1.2.3.4.5.6.7.8.9.10.1' })],
    ['a build that is a number, not a string', JSON.stringify({ ...good, build: 11 })],
    ['a build of 7 digits', JSON.stringify({ ...good, build: '1234567' })],
    ['an empty build', JSON.stringify({ ...good, build: '' })],
    ['another platform', JSON.stringify({ ...good, platform: 'web' })],
    ['a field nobody asked for', JSON.stringify({ ...good, model: 'iPhone 17' })],
    ['a body over 8 KB', JSON.stringify({ ...good, text: 'x'.repeat(8200) })],
  ])('refuses %s as invalid', (_, raw) => {
    expect(parseFeedback(raw)).toEqual({ ok: false, error: 'invalid' })
  })
})

describe('feedbackMail', () => {
  it('puts the app in the subject, and the text, the email and the warning line in the body', () => {
    const mail = feedbackMail({ text: 'Hello', email: 'learner@example.com', app: '0.1', build: '11', platform: 'android' }, TO)
    expect(mail).toEqual({
      from: 'feedback@nobimichi.com',
      to: TO,
      subject: 'Feedback: Nobimichi 0.1 (11) on Android',
      text: 'Hello\n\nEmail: learner@example.com\nApp: Nobimichi 0.1 (11) on Android\n\nDon’t reply from this inbox. It shows your private address.\n',
    })
  })

  it('says when no email was given, and never sets a Reply-To', () => {
    const mail = feedbackMail({ text: 'Hi', email: null, app: '1.2.3', build: '7', platform: 'ios' }, TO)
    expect(mail.text).toContain('\nEmail: none given\nApp: Nobimichi 1.2.3 (7) on iPhone\n')
    expect(Object.keys(mail)).not.toContain('replyTo')
    expect(Object.keys(mail)).toEqual(['from', 'to', 'subject', 'text'])
  })

  it('never puts the learner’s words in the subject', () => {
    expect(feedbackMail({ ...good, email: null, platform: 'ios', text: 'Subject: spam' }, TO).subject).toBe('Feedback: Nobimichi 0.1 (11) on iPhone')
  })
})

describe('POST /api/feedback', () => {
  it('emails the message to the support inbox and says ok, never cached', async () => {
    const e = env()
    expect(await answer(await worker.fetch(post(good), e))).toEqual({ status: 200, body: { ok: true }, cache: 'no-store' })
    const mail = (e.FEEDBACK_MAIL as ReturnType<typeof mailbox>).sent
    expect(mail).toHaveLength(1)
    expect(mail[0]).toMatchObject({ to: TO, from: 'feedback@nobimichi.com', subject: 'Feedback: Nobimichi 0.1 (11) on iPhone' })
  })

  it.each([
    ['text', { ...good, text: '' }],
    ['email', { ...good, email: 'nope' }],
    ['invalid', { ...good, extra: 1 }],
    ['invalid', 'not json'],
  ])('answers 400 %s and sends nothing', async (error, body) => {
    const e = env()
    expect(await answer(await worker.fetch(post(body), e))).toMatchObject({ status: 400, body: { error } })
    expect((e.FEEDBACK_MAIL as ReturnType<typeof mailbox>).send).not.toHaveBeenCalled()
  })

  it('refuses a request from a web page: the apps send no Origin', async () => {
    const e = env()
    const res = await worker.fetch(post(good, { origin: 'https://nobimichi.com' }), e)
    expect(await answer(res)).toMatchObject({ status: 403, body: { error: 'invalid' } })
    expect((e.FEEDBACK_MAIL as ReturnType<typeof mailbox>).send).not.toHaveBeenCalled()
  })

  it('answers 405 to anything but a POST', async () => {
    expect((await worker.fetch(post(null, {}, 'GET'), env())).status).toBe(405)
  })

  it('refuses a body over 8 KB before reading it, by its Content-Length', async () => {
    const res = await worker.fetch(post(good, { 'content-length': '9000' }), env())
    expect(await answer(res)).toMatchObject({ status: 400, body: { error: 'invalid' } })
  })

  it('counts 3 a minute per internet address, keyed by the address and nothing else', async () => {
    const FEEDBACK_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const e = env({ FEEDBACK_LIMIT })
    const res = await worker.fetch(post(good, { 'cf-connecting-ip': '1.2.3.4' }), e)
    expect(await answer(res)).toMatchObject({ status: 429, body: { error: 'busy' } })
    expect(FEEDBACK_LIMIT.limit).toHaveBeenCalledWith({ key: '1.2.3.4' })
    expect((e.FEEDBACK_MAIL as ReturnType<typeof mailbox>).send).not.toHaveBeenCalled()
  })

  it('stops at 30 a minute from everyone together', async () => {
    const FEEDBACK_ALL_LIMIT = { limit: vi.fn(async () => ({ success: false })) }
    const e = env({ FEEDBACK_ALL_LIMIT })
    expect(await answer(await worker.fetch(post(good, { 'cf-connecting-ip': '1.2.3.4' }), e))).toMatchObject({ status: 429, body: { error: 'busy' } })
    expect(FEEDBACK_ALL_LIMIT.limit).toHaveBeenCalledWith({ key: 'all' })
  })

  it('answers 503 when the email can’t be sent, and logs neither the text nor the address', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(post(good), env({ FEEDBACK_MAIL: mailbox(true) }))
    expect(await answer(res)).toMatchObject({ status: 503, body: { error: 'unavailable' } })
    const logged = JSON.stringify(log.mock.calls)
    expect(logged).not.toContain('learner@example.com')
    expect(logged).not.toContain('furigana')
    expect(logged).not.toContain(TO)
  })

  it.each([
    ['the inbox address isn’t set', { FEEDBACK_TO: undefined }],
    ['there is no mail binding', { FEEDBACK_MAIL: undefined }],
  ])('answers 503 when %s', async (_, extra) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await answer(await worker.fetch(post(good), env(extra)))).toMatchObject({ status: 503, body: { error: 'unavailable' } })
  })

  it('works on the first address too, like the other endpoints', async () => {
    const req = new Request('https://getkomichi.com/api/feedback', { method: 'POST', body: JSON.stringify(good) })
    expect((await worker.fetch(req, env())).status).toBe(200)
  })
})
