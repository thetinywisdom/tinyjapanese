import course from '@/content/course'
import { kanjiId } from './questions'
import { previewHistory } from './preview'
import { isReady, itemState, pickRound } from './schedule'

const now = Date.UTC(2026, 11, 5)

test('preview history: the first ten kanji, a mix of learning and well known', () => {
  const items = Object.values(previewHistory(course, now))
  expect(items.map((i) => i.id)).toEqual(course.kanji.slice(0, 10).map((k) => kanjiId(k.char)))
  expect(items.some((i) => itemState(i) === 'learning')).toBe(true)
  expect(items.some((i) => itemState(i) === 'known')).toBe(true)
})

test('preview history: a review is ready, and some in it become well known with one right answer', () => {
  const round = pickRound(Object.values(previewHistory(course, now)), now)
  expect(round.length).toBeGreaterThan(0)
  expect(round.every((i) => isReady(i, now))).toBe(true)
  expect(round.filter((i) => i.streak === 3).length).toBeGreaterThanOrEqual(3)
})

test("the preview's Today states show what they say", async () => {
  const { loadAllLevels } = await import('@/content/levels')
  const { default: course } = await import('@/content/course')
  const { emptyProgress } = await import('@/lib/progress/store')
  const { furthestBehind } = await import('./behind')
  const { grammarWait } = await import('./grammar')
  const { previewState } = await import('./preview')
  await loadAllLevels()
  const at = (s: Parameters<typeof previewState>[0]) => {
    const { startLevel, items } = previewState(s, Date.now())
    return { ...emptyProgress(), items, settings: { ...emptyProgress().settings, startLevel } }
  }
  expect(furthestBehind(course, at('Verb forms behind'))).toBe('verbs')
  expect(furthestBehind(course, at('Grammar behind'))).toBe('grammar')
  expect(furthestBehind(course, at('Grammar behind, review due'))).toBe('grammar')
  expect(furthestBehind(course, at('Even levels'))).toBeNull()
  expect(grammarWait(at('Grammar waits for a form'))).not.toBeNull()
})
