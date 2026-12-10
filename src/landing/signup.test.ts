import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendSignup } from './signup'

afterEach(() => vi.unstubAllGlobals())

describe('sendSignup', () => {
  it('posts the email and level, and is true when the endpoint says ok', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    expect(await sendSignup('a@b.co', 2, '/api/subscribe')).toBe(true)
    const [url, init] = mock.mock.calls[0]
    expect(url).toBe('/api/subscribe')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({ email: 'a@b.co', level: 2 })
  })

  it('sends which form it came from when given', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    await sendSignup('a@b.co', 1, '/api/subscribe', 'check')
    expect(JSON.parse(String(mock.mock.calls[0][1].body))).toEqual({ email: 'a@b.co', level: 1, source: 'check' })
  })

  it('sends no level when there isn’t one (the price card and the closing band)', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    await sendSignup('a@b.co', null, '/api/subscribe', 'price')
    expect(JSON.parse(String(mock.mock.calls[0][1].body))).toEqual({ email: 'a@b.co', source: 'price' })
  })

  it('is false when the endpoint refuses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"ok":false}', { status: 502 })),
    )
    expect(await sendSignup('a@b.co', 0, '/api/subscribe')).toBe(false)
  })

  it('is false when the network is down', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('offline'))),
    )
    expect(await sendSignup('a@b.co', 0, '/api/subscribe')).toBe(false)
  })

  it('is false, and sends nothing, when the build has no endpoint', async () => {
    const mock = vi.fn()
    vi.stubGlobal('fetch', mock)
    expect(await sendSignup('a@b.co', 0, '')).toBe(false)
    expect(mock).not.toHaveBeenCalled()
  })
})
