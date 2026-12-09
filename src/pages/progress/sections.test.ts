import { loadAllLevels } from '@/content/levels'
import { emptyProgress } from '@/lib/progress/store'
import { sections, tally } from './sections'
import type { Progress } from '@/lib/progress/types'

const at = (startLevel: Progress['settings']['startLevel']): Progress => {
  const p = emptyProgress()
  return { ...p, settings: { ...p.settings, startLevel } }
}
beforeAll(() => loadAllLevels())

const section = (p: Progress, id: string) => sections(p).find((s) => s.id === id)!

test('starting at N3 counts the kana and every N5 and N4 kanji and word as known, as the lessons do', () => {
  const p = at('N3')
  for (const id of ['hiragana', 'katakana', 'n5-kanji', 'n5-words', 'n4-kanji', 'n4-words']) {
    const c = tally(section(p, id).tiles)
    expect(c.known, id).toBe(c.total)
    expect(section(p, id).tiles.every((t) => t.skipped)).toBe(true)
  }
  for (const id of ['n3-kanji', 'n3-words']) expect(tally(section(p, id).tiles).known, id).toBe(0)
})

test('starting with kana, or before any start is set, skips nothing', () => {
  for (const p of [at('kana'), at(null)]) for (const id of ['hiragana', 'n5-kanji']) expect(tally(section(p, id).tiles).known).toBe(0)
})

test('starting at N5 skips only the kana', () => {
  const p = at('N5')
  expect(tally(section(p, 'hiragana').tiles).known).toBe(section(p, 'hiragana').tiles.length)
  expect(tally(section(p, 'n5-kanji').tiles).known).toBe(0)
})

test('an item with its own progress keeps its own state, even below the start', () => {
  const p = at('N3')
  const first = section(p, 'n5-kanji').tiles[0]
  const id = `kanji:${first.key}`
  const learning = { ...p, items: { [id]: { id, learnedAt: 1, dueAt: 2, intervalDays: 1, streak: 1, lapses: 0, lastReviewedAt: 1 } } }
  const t = section(learning, 'n5-kanji').tiles[0]
  expect(t.state).toBe('learning')
  expect(t.skipped).toBeUndefined()
})
