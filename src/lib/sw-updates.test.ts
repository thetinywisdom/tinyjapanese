import { watchForUpdates } from './sw-updates'

afterEach(() => vi.useRealTimers())

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

test('an open tab checks for a new version every hour', () => {
  vi.useFakeTimers()
  const update = vi.fn(() => Promise.resolve())
  const stop = watchForUpdates({ update })
  expect(update).not.toHaveBeenCalled()
  vi.advanceTimersByTime(60 * 60 * 1000)
  expect(update).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(60 * 60 * 1000)
  expect(update).toHaveBeenCalledTimes(2)
  stop()
  vi.advanceTimersByTime(60 * 60 * 1000)
  expect(update).toHaveBeenCalledTimes(2)
})

test('coming back to the tab checks for a new version', () => {
  const update = vi.fn(() => Promise.resolve())
  const stop = watchForUpdates({ update })
  setVisibility('hidden')
  expect(update).not.toHaveBeenCalled()
  setVisibility('visible')
  expect(update).toHaveBeenCalledTimes(1)
  stop()
  setVisibility('visible')
  expect(update).toHaveBeenCalledTimes(1)
})

test('a failed check (offline) is ignored', async () => {
  const update = vi.fn(() => Promise.reject(new Error('offline')))
  const stop = watchForUpdates({ update })
  setVisibility('visible')
  await Promise.resolve()
  expect(update).toHaveBeenCalledTimes(1)
  stop()
})
