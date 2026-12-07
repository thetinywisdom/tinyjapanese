import course from '@/content/course'
import { emptyProgress } from '@/lib/progress/store'
import type { Progress } from '@/lib/progress/types'
import { itemText } from './describe'
import { courseItem, lessonQuestions, nextLesson, reviewQuestions } from './lesson'
import { seeded } from './random'
import { learnItem } from './schedule'

const t0 = Date.UTC(2026, 11, 5)
const withLearned = (ids: string[]): Progress => ({
  ...emptyProgress(),
  items: Object.fromEntries(ids.map((id) => [id, learnItem(id, t0)])),
})

test('a fresh learner starts with the numbers', () => {
  const items = nextLesson(course, emptyProgress())
  expect(items.map(itemText).join('')).toBe('一二三四五')
})

test('a word whose kanji are all learned comes first, kanji fill the rest', () => {
  const items = nextLesson(course, withLearned(['kanji:一', 'kanji:人']))
  expect(items).toHaveLength(5)
  expect(items[0]).toMatchObject({ kind: 'word', id: expect.stringMatching(/^word:/) })
  expect(items[0].kind === 'word' && items[0].word.word).toBe('一人')
  expect(
    items
      .slice(1)
      .map((i) => (i.kind === 'kanji' ? i.kanji.char : '?'))
      .join(''),
  ).toBe('二三四五')
})

test('nothing left gives an empty lesson', () => {
  const all = [...course.kanji.map((k) => `kanji:${k.char}`), ...course.words.map((w) => `word:${w.id}`)]
  expect(nextLesson(course, withLearned(all))).toEqual([])
})

test('a lesson asks every reading and the meaning of each kanji', () => {
  const day = course.kanji.find((k) => k.char === '日')!
  const qs = lessonQuestions([{ kind: 'kanji', id: 'kanji:日', kanji: day }], course, seeded(1))
  expect(qs).toHaveLength(4)
  expect(qs.filter((q) => q.type === 'reading')).toHaveLength(3)
  expect(qs.filter((q) => q.type === 'meaning')).toHaveLength(1)
})

test('reviews ask the meaning and a different reading each time, even at the top of the ladder', () => {
  const day = course.kanji.find((k) => k.char === '日')!
  const item = { kind: 'kanji' as const, id: 'kanji:日', kanji: day }
  const asked = [0, 1, 2].map((reviews) => {
    const qs = reviewQuestions(item, { ...learnItem('kanji:日', t0), streak: 6, reviews }, course, seeded(1))
    expect(qs.map((q) => q.type).sort()).toEqual(['meaning', 'reading'])
    const r = qs.find((q) => q.type === 'reading')
    return r?.type === 'reading' ? r.word + r.highlight.start : ''
  })
  expect(new Set(asked).size).toBe(3)
})

test('a verb exception is reviewed on its own, only in forms already learned', () => {
  const item = courseItem(course, 'exception:suru')!
  expect(item.kind).toBe('exception')
  const learned = (id: string) => id === 'form:masu' || id === 'form:nai'
  const forms = new Set<string>()
  for (let s = 0; s < 40; s++) {
    const [q] = reviewQuestions(item, learnItem('exception:suru', 0), course, seeded(s), learned)
    expect(q.itemId).toBe('exception:suru')
    if (q.type === 'verb-form') forms.add(q.form)
  }
  expect([...forms].sort()).toEqual(['masu', 'nai'])
  expect(itemText(courseItem(course, 'exception:iku')!)).toBe('行く')
})
