import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendSignup } from './signup'

afterEach(() => vi.unstubAllGlobals())

describe('sendSignup', () => {
  it('posts only the email and the hidden field, to the site’s own endpoint', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    expect(await sendSignup('a@b.co', '')).toBe(true)
    const [url, init] = mock.mock.calls[0]
    expect(url).toBe('/api/subscribe')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({ email: 'a@b.co', website: '' })
  })

  it('is false when the endpoint refuses', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ok":false}', { status: 502 })))
    expect(await sendSignup('a@b.co', '')).toBe(false)
  })

  it('is false when the network is down', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
    expect(await sendSignup('a@b.co', '')).toBe(false)
  })

  it('is false for a page that isn’t the endpoint’s answer, such as a Wi-Fi sign-in page', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>Sign in to the Wi-Fi</html>')))
    expect(await sendSignup('a@b.co', '')).toBe(false)
  })

  it('gives up on an endpoint that never answers', async () => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"ok":true}'))
    vi.stubGlobal('fetch', mock)
    await sendSignup('a@b.co', '')
    expect(mock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)
  })
})
