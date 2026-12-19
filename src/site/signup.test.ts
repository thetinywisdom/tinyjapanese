import { afterEach, describe, expect, it, vi } from 'vitest'
import { ownPhone, sendPhone, sendSignup } from './signup'

afterEach(() => vi.unstubAllGlobals())

describe('sendSignup', () => {
  it('posts only the email and the hidden field, to the site’s own endpoint', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true,"pass":"p.1"}'))
    vi.stubGlobal('fetch', mock)
    expect(await sendSignup('a@b.co', '')).toEqual({ state: 'joined', pass: 'p.1' })
    const [url, init] = mock.mock.calls[0]
    expect(url).toBe('/api/subscribe')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({ email: 'a@b.co', website: '' })
  })

  it('fails when the endpoint refuses', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ok":false}', { status: 502 })))
    expect(await sendSignup('a@b.co', '')).toEqual({ state: 'failed', pass: '' })
  })

  it('tells too many sign-ups at once from a failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ok":false}', { status: 429 })))
    expect(await sendSignup('a@b.co', '')).toEqual({ state: 'busy', pass: '' })
  })

  it('fails when the network is down', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
    expect(await sendSignup('a@b.co', '')).toEqual({ state: 'failed', pass: '' })
  })

  it('fails for a page that isn’t the endpoint’s answer, such as a Wi-Fi sign-in page', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>Sign in to the Wi-Fi</html>')))
    expect(await sendSignup('a@b.co', '')).toEqual({ state: 'failed', pass: '' })
  })

  it('gives up on an endpoint that never answers', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    await sendSignup('a@b.co', '')
    expect(mock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)
  })
})

describe('sendPhone', () => {
  const replies = (...statuses: number[]) => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}', { status: statuses[mock.mock.calls.length - 1] }))
    vi.stubGlobal('fetch', mock)
    return mock
  }

  it('posts the answer, and lets it finish when they close the page', async () => {
    const mock = replies(200)
    await sendPhone('a@b.co', 'android', 'p.1')
    const [url, init] = mock.mock.calls[0]
    expect(url).toBe('/api/phone')
    expect(JSON.parse(String(init.body))).toEqual({ email: 'a@b.co', phone: 'android', pass: 'p.1' })
    expect(init.keepalive).toBe(true)
    expect(mock).toHaveBeenCalledTimes(1)
  })

  it.each([[[502, 200], 2], [[502, 502], 2], [[403], 1], [[429], 1]])('with answers %s it sends %i times, and never fails', async (statuses, times) => {
    const mock = replies(...statuses)
    await expect(sendPhone('a@b.co', 'iphone', 'p.1')).resolves.toBeUndefined()
    expect(mock).toHaveBeenCalledTimes(times)
  })
})

describe('ownPhone', () => {
  it('knows nothing about a browser it can’t place', () => {
    expect(ownPhone('')).toBeNull()
    expect(ownPhone('Mozilla/5.0 (X11; Linux x86_64) Firefox/133.0')).toBeNull()
  })
})
