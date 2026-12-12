import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// The module remembers what it sent this page load, so each test gets a fresh copy.
const load = async () => {
  vi.resetModules()
  return import('./count')
}

let beacon: ReturnType<typeof vi.fn>
beforeEach(() => {
  localStorage.clear()
  beacon = vi.fn(() => true)
  vi.stubGlobal('navigator', { ...navigator, sendBeacon: beacon })
})
afterEach(() => vi.unstubAllGlobals())

const sentBodies = () => beacon.mock.calls.map(([, body]) => JSON.parse(String(body)))

describe('count', () => {
  it('sends the event and label to the counter', async () => {
    const { count } = await load()
    count('view', 'home', '/api/count')
    expect(beacon).toHaveBeenCalledWith('/api/count', '{"e":"view","l":"home"}')
  })

  it('sends the same count once per page load', async () => {
    const { count } = await load()
    count('signup-start', '', '/api/count')
    count('signup-start', '', '/api/count')
    expect(sentBodies()).toEqual([{ e: 'signup-start' }])
  })

  it('sends nothing when counting is turned off on this device', async () => {
    const { count, setTurnedOff, OFF_KEY } = await load()
    setTurnedOff(true)
    expect(localStorage.getItem(OFF_KEY)).toBe('1')
    count('view', 'home', '/api/count')
    expect(beacon).not.toHaveBeenCalled()
  })

  it('sends again once it is turned back on', async () => {
    const { count, setTurnedOff, OFF_KEY } = await load()
    setTurnedOff(true)
    setTurnedOff(false)
    expect(localStorage.getItem(OFF_KEY)).toBeNull()
    count('view', 'home', '/api/count')
    expect(beacon).toHaveBeenCalledTimes(1)
  })

  it('sends nothing when the browser sends Global Privacy Control', async () => {
    vi.stubGlobal('navigator', { ...navigator, sendBeacon: beacon, globalPrivacyControl: true })
    const { count, browserSaysNo } = await load()
    expect(browserSaysNo()).toBe(true)
    count('view', 'home', '/api/count')
    expect(beacon).not.toHaveBeenCalled()
  })

  it('sends nothing from a build with no counter address (the app, previews)', async () => {
    const { count } = await load()
    count('view', 'home', undefined)
    count('view', 'home', '')
    expect(beacon).not.toHaveBeenCalled()
  })
})

describe('referringSite', () => {
  it.each([
    ['https://news.ycombinator.com/item?id=1', 'news.ycombinator.com'],
    ['https://www.reddit.com/r/LearnJapanese/comments/abc', 'reddit.com'],
    ['http://Example.ORG/', 'example.org'],
  ])('keeps only the site’s name of %s', async (ref, site) => {
    const { referringSite } = await load()
    expect(referringSite(ref, 'getkomichi.com')).toBe(site)
  })

  it.each([
    ['no referrer', ''],
    ['our own site', 'https://getkomichi.com/credits/'],
    ['an app link', 'android-app://com.google.android.gm/'],
    ['a name with no dot', 'http://localhost:5173/'],
  ])('is empty for %s', async (_, ref) => {
    const { referringSite } = await load()
    expect(referringSite(ref, 'getkomichi.com')).toBe('')
  })
})
