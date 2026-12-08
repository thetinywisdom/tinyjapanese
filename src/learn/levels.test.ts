import course from '@/content/course'
import { courseLevelOfWord, loadAllLevels } from '@/content/levels'
import { emptyProgress } from '@/lib/progress/store'
import type { Progress, StartLevel } from '@/lib/progress/types'
import { counts, currentLevel } from './counts'
import { itemText } from './describe'
import { nextLesson } from './lesson'
import { kanjiId } from './questions'
import { learnItem } from './schedule'

beforeAll(async () => {
  await loadAllLevels()
})

const t0 = Date.UTC(2026, 11, 5)
const at = (startLevel: StartLevel | null, learned: string[] = []): Progress => ({
  ...emptyProgress(),
  settings: { ...emptyProgress().settings, theme: 'system', startLevel },
  items: Object.fromEntries(learned.map((id) => [id, learnItem(id, t0)])),
})
const n5 = () => course.kanji.filter((k) => k.level === 'N5').map((k) => kanjiId(k.char))

test('the loaded course runs N5, then N4, then N3, in order', () => {
  const levels = course.kanji.map((k) => k.level)
  expect(levels.indexOf('N4')).toBe(80)
  expect(levels.lastIndexOf('N5')).toBe(79)
  expect(levels.filter((l) => l === 'N4')).toHaveLength(166)
  expect(levels.filter((l) => l === 'N3')).toHaveLength(367)
})

test('after every N5 kanji, lessons go on to N4', () => {
  const p = at('N5', [...n5(), ...course.words.filter((w) => courseLevelOfWord(w) === 'N5').map((w) => `word:${w.id}`)])
  const items = nextLesson(course, p)
  expect(items).toHaveLength(5)
  // Words made of known kanji open up too, two a lesson at most.
  expect(items.filter((i) => i.kind === 'word').length).toBeLessThanOrEqual(2)
  expect(items.every((i) => (i.kind === 'kanji' ? i.kanji.level : i.kind === 'word' ? courseLevelOfWord(i.word) : '') === 'N4')).toBe(true)
  expect(currentLevel(course, p)).toBe('N4')
})

test('starting at N4 skips N5: no N5 kanji or words are offered, but N5 kanji count as known for N4 words', () => {
  const p = at('N4')
  const first = nextLesson(course, p)
  const level = (i: (typeof first)[number]) => (i.kind === 'kanji' ? i.kanji.level : i.kind === 'word' ? courseLevelOfWord(i.word) : 'kana')
  expect(first.map(level)).toEqual(['N4', 'N4', 'N4', 'N4', 'N4'])
  expect(first.filter((i) => i.kind === 'kanji').length).toBeGreaterThanOrEqual(3)
  expect(first.map(itemText).every(Boolean)).toBe(true)
})

test('counts are per level', () => {
  const p = at('N4', [kanjiId(course.kanji[80].char)])
  expect(counts(course, p, 'N4')).toMatchObject({ kanjiLearned: 1, kanjiTotal: 166 })
  expect(counts(course, p, 'N3')).toMatchObject({ kanjiLearned: 0, kanjiTotal: 367 })
  expect(counts(course, p, 'N5')).toMatchObject({ kanjiLearned: 0, kanjiTotal: 80 })
})
