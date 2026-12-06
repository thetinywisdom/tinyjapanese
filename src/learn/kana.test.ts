import course from '@/content/course'
import kana from '@/content/kana-course'
import { emptyProgress } from '@/lib/progress/store'
import type { Progress, StartLevel } from '@/lib/progress/types'
import { judgeReading } from './answers'
import { kanaQuestions } from './questions'
import { lessonQuestions, nextLesson, reviewQuestions } from './lesson'
import { seeded } from './random'
import { learnItem } from './schedule'

const t0 = Date.UTC(2026, 11, 5)
const k = (c: string) => kana.find((x) => x.char === c)!
const starting = (startLevel: StartLevel | null, learned: string[] = []): Progress => ({
  ...emptyProgress(),
  settings: { ...emptyProgress().settings, theme: 'system', startLevel },
  items: Object.fromEntries(learned.map((id) => [id, learnItem(id, t0)])),
})
const text = (p: Progress) =>
  nextLesson(course, p).map((i) => (i.kind === 'kana' ? i.kana.char : i.kind === 'kanji' ? i.kanji.char : i.kind === 'word' ? i.word.word : ''))

test('a kana lesson asks the sound of each kana and to pick it from four', () => {
  const [sound, pick] = kanaQuestions(k('カ'), seeded(1))
  expect(sound).toMatchObject({ type: 'kana-sound', itemId: 'kana:カ', kana: 'カ', romaji: 'ka' })
  expect(pick).toMatchObject({ type: 'kana-pick', itemId: 'kana:カ', romaji: 'ka', answer: 'カ' })
  if (pick.type !== 'kana-pick') return
  expect(new Set(pick.choices).size).toBe(4)
  expect(pick.choices).toContain('カ')
  expect(pick.choices.every((c) => /^[ァ-ヶ]+$/.test(c))).toBe(true)
})

test('a kana that looks like another is asked next to it', () => {
  const pick = kanaQuestions(k('シ'), seeded(2))[1]
  expect(pick.type === 'kana-pick' && pick.choices).toContain('ツ')
})

test.each([
  ['ka', 'カ'],
  ['shi', 'し'],
  ['si', 'し'],
  ['ji', 'ぢ'],
  ['o', 'を'],
  ['wo', 'を'],
  ['n', 'ん'],
  ['nn', 'ん'],
  ['kya', 'きゃ'],
  ['カ', 'カ'],
])('typing "%s" for %s is right', (typed, c) => {
  const sound = kanaQuestions(k(c), seeded(1))[0]
  if (sound.type !== 'kana-sound') throw new Error('not a sound question')
  expect(judgeReading(typed, sound).kind).toBe('right')
})

test('a missed kana says the right sound', () => {
  const sound = kanaQuestions(k('ぬ'), seeded(1))[0]
  if (sound.type !== 'kana-sound') throw new Error('not a sound question')
  expect(judgeReading('me', sound)).toEqual({ kind: 'wrong', expected: 'ぬ' })
})

test('starting from kana, lessons go row by row, then on to kanji', () => {
  expect(text(starting('kana'))).toEqual([...'あいうえお'])
  expect(
    text(
      starting(
        'kana',
        [...'あいうえお'].map((c) => `kana:${c}`),
      ),
    ),
  ).toEqual([...'かきくけこ'])
  expect(
    text(
      starting(
        'kana',
        kana.map((x) => `kana:${x.char}`),
      ),
    ),
  ).toEqual([...'一二三四五'])
})

test('a lesson row skips kana already learned', () => {
  expect(text(starting('kana', ['kana:か', 'kana:き']))).toEqual([...'あいうえお'])
  expect(
    text(
      starting(
        'kana',
        [...'あいうえおか'].map((c) => `kana:${c}`),
      ),
    ),
  ).toEqual([...'きくけこ'])
})

test('starting at N5, or not yet chosen, lessons are kanji', () => {
  expect(text(starting('N5'))).toEqual([...'一二三四五'])
  expect(text(starting(null))).toEqual([...'一二三四五'])
})

test('a kana lesson practises every kana; a review asks its sound', () => {
  const items = nextLesson(course, starting('kana'))
  const qs = lessonQuestions(items, course, seeded(1))
  expect(qs.filter((q) => q.type === 'kana-sound')).toHaveLength(5)
  expect(qs.filter((q) => q.type === 'kana-pick')).toHaveLength(5)
  const review = reviewQuestions(items[0], learnItem(items[0].id, t0), course, seeded(1))
  expect(review.map((q) => q.type)).toEqual(['kana-sound'])
})
