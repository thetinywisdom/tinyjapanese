import { emptyProgress, loadProgress, parseProgress, saveProgress, STORAGE_KEY } from './store'
import type { ItemProgress, Progress } from './types'

class MemoryStorage implements Storage {
  data = new Map<string, string>()
  get length() {
    return this.data.size
  }
  clear() {
    this.data.clear()
  }
  getItem(key: string) {
    return this.data.get(key) ?? null
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null
  }
  removeItem(key: string) {
    this.data.delete(key)
  }
  setItem(key: string, value: string) {
    this.data.set(key, value)
  }
}

const item = (id: string): ItemProgress => ({
  id, learnedAt: 1, dueAt: 2, intervalDays: 1, streak: 1, lapses: 0, lastReviewedAt: null,
})

test('an empty browser starts with empty progress', () => {
  const { progress, status } = loadProgress(new MemoryStorage())
  expect(status).toBe('empty')
  expect(progress).toEqual(emptyProgress())
  expect(progress.settings).toEqual({ theme: 'light', color: 'ai', startLevel: null, placement: {} })
})

test('saved progress loads back the same', () => {
  const storage = new MemoryStorage()
  const p: Progress = { ...emptyProgress(), items: { 'kanji:日': item('kanji:日') }, updatedAt: 5 }
  expect(saveProgress(p, storage)).toBe(true)
  expect(loadProgress(storage)).toEqual({ progress: p, status: 'ok' })
})

test('damaged progress is kept aside and the app starts fresh', () => {
  const storage = new MemoryStorage()
  storage.setItem(STORAGE_KEY, 'not json at all')
  const { progress, status } = loadProgress(storage)
  expect(status).toBe('corrupt')
  expect(progress).toEqual(emptyProgress())
  const backups = [...storage.data.keys()].filter((k) => k.startsWith(`${STORAGE_KEY}.corrupt-`))
  expect(backups).toHaveLength(1)
  expect(storage.getItem(backups[0])).toBe('not json at all')
})

test('progress from a newer version is left as it is and reported as newer', () => {
  const storage = new MemoryStorage()
  const raw = JSON.stringify({ version: 2, items: {}, settings: {}, updatedAt: 1 })
  storage.setItem(STORAGE_KEY, raw)
  expect(loadProgress(storage).status).toBe('newer')
  expect([...storage.data.entries()]).toEqual([[STORAGE_KEY, raw]])
})

test('one broken item is dropped and the rest are kept', () => {
  const storage = new MemoryStorage()
  const p = { ...emptyProgress(), items: { 'kanji:日': item('kanji:日'), 'kanji:月': { id: 'kanji:月', dueAt: 'soon' } } }
  storage.setItem(STORAGE_KEY, JSON.stringify(p))
  const { progress, status } = loadProgress(storage)
  expect(status).toBe('ok')
  expect(Object.keys(progress.items)).toEqual(['kanji:日'])
})

test('a browser that blocks storage is reported as unavailable', () => {
  const storage = new MemoryStorage()
  storage.getItem = () => {
    throw new DOMException('blocked', 'SecurityError')
  }
  expect(loadProgress(storage)).toEqual({ progress: emptyProgress(), status: 'unavailable' })
})

test('saving reports failure when storage is full', () => {
  const storage = new MemoryStorage()
  storage.setItem = () => {
    throw new DOMException('full', 'QuotaExceededError')
  }
  expect(saveProgress(emptyProgress(), storage)).toBe(false)
})

test('reloading with the same damaged data keeps only one copy', () => {
  const storage = new MemoryStorage()
  storage.setItem(STORAGE_KEY, 'not json at all')
  vi.useFakeTimers()
  for (let i = 0; i < 3; i++) {
    loadProgress(storage)
    vi.advanceTimersByTime(1000)
  }
  vi.useRealTimers()
  const backups = [...storage.data.keys()].filter((k) => k.startsWith(`${STORAGE_KEY}.corrupt-`))
  expect(backups).toHaveLength(1)
})

test('with no room for a copy, damaged data stays in place and is reported as not kept', () => {
  const storage = new MemoryStorage()
  storage.setItem(STORAGE_KEY, 'not json at all')
  storage.setItem = () => {
    throw new DOMException('full', 'QuotaExceededError')
  }
  const { progress, status } = loadProgress(storage)
  expect(status).toBe('corrupt-unkept')
  expect(progress).toEqual(emptyProgress())
  expect(storage.getItem(STORAGE_KEY)).toBe('not json at all')
})

test('never saves over progress from a newer version', () => {
  const storage = new MemoryStorage()
  const newer = JSON.stringify({ version: 2, items: { 'kanji:日': {} }, settings: {}, updatedAt: 9 })
  storage.setItem(STORAGE_KEY, newer)
  expect(saveProgress(emptyProgress(), storage)).toBe(false)
  expect(storage.getItem(STORAGE_KEY)).toBe(newer)
})

test('the colour theme and placement results are kept, and unknown values fall back', () => {
  const p = parseProgress({ version: 1, items: {}, settings: { theme: 'light', color: 'kin', placement: { kana: 'N5', verbs: 7, nope: 'x' } } })
  expect(p?.settings.color).toBe('kin')
  expect(p?.settings.placement).toEqual({ kana: 'N5' })
  expect(parseProgress({ version: 1, items: {}, settings: { color: 'teal' } })?.settings.color).toBe('ai')
})

test('sound stays on unless it was turned off', () => {
  expect(parseProgress({ version: 1, items: {}, settings: { sound: false } })?.settings.sound).toBe(false)
  expect(parseProgress({ version: 1, items: {}, settings: { sound: 'loud' } })?.settings.sound).toBeUndefined()
})
