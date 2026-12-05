import course from '@/content/course'
import { meaningQuestion, readingQuestions } from './questions'
import { seeded } from './random'

const words = (m: string) => m.split(/[;,]/).map((x) => x.trim().toLowerCase()).filter(Boolean)
const pool = course.kanji.map((k) => k.meaning)

test('日 gives one reading question per reading, with its highlight', () => {
  const k = course.kanji.find((x) => x.char === '日')!
  const qs = readingQuestions(k)
  expect(qs).toHaveLength(3)
  expect(qs[1]).toMatchObject({ type: 'reading', itemId: 'kanji:日', word: '日曜日', highlight: { start: 0, end: 1, sound: 'にち' } })
  expect(qs[1].accepted).toEqual(expect.arrayContaining(['にち']))
  expect(qs[1].others).toEqual(expect.arrayContaining(['ひ', 'び']))
  expect(qs[1].others).not.toContain('にち')
})

test.each(course.kanji.map((k) => [k.char, k.meaning]))('%s: four distinct choices, none sharing a word', (char, meaning) => {
  const q = meaningQuestion(`kanji:${char}`, char, meaning, pool, seeded(1))
  expect(q.choices).toHaveLength(4)
  expect(new Set(q.choices).size).toBe(4)
  expect(q.choices).toContain(meaning)
  const seen = new Set<string>()
  for (const c of q.choices) for (const w of words(c)) {
    expect(seen.has(w), `${char}: "${w}" twice in ${q.choices.join(' | ')}`).toBe(false)
    seen.add(w)
  }
})

test('the same seed gives the same choices', () => {
  const a = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  const b = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  expect(a.choices).toEqual(b.choices)
})
