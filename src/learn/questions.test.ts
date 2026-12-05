import course from '@/content/course'
import { meaningQuestion, readingQuestions } from './questions'
import { seeded } from './random'

/** The words of a meaning as a learner reads them: "to leave" and "leave (a place)" are both "leave". */
const words = (m: string) =>
  m
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[;,]/)
    .map((x) => x.trim().replace(/^to /, ''))
    .filter(Boolean)
const pool = [...course.kanji.map((k) => k.meaning), ...course.words.map((w) => w.meaning)]

test('日 gives one reading question per reading, with its highlight', () => {
  const k = course.kanji.find((x) => x.char === '日')!
  const qs = readingQuestions(k)
  expect(qs).toHaveLength(3)
  expect(qs[1]).toMatchObject({ type: 'reading', itemId: 'kanji:日', word: '日曜日', highlight: { start: 0, end: 1, sound: 'にち' } })
  expect(qs[1].accepted).toEqual(expect.arrayContaining(['にち']))
  expect(qs[1].others).toEqual(expect.arrayContaining(['ひ', 'び']))
  expect(qs[1].others).not.toContain('にち')
})

test.each([...course.kanji.map((k) => [k.char, k.meaning]), ...course.words.map((w) => [w.word, w.meaning])])(
  '%s: four distinct choices, none sharing a word',
  (char, meaning) => {
    for (let seed = 1; seed <= 20; seed++) {
      const q = meaningQuestion(`item:${char}`, char, meaning, pool, seeded(seed))
      expect(q.choices).toHaveLength(4)
      expect(new Set(q.choices).size).toBe(4)
      expect(q.choices).toContain(meaning)
      const seen = new Set<string>()
      for (const c of q.choices)
        for (const w of words(c)) {
          expect(seen.has(w), `${char}: "${w}" twice in ${q.choices.join(' | ')}`).toBe(false)
          seen.add(w)
        }
    }
  },
)

test('"to leave" and "leave" are the same word, so 出 never offers another right answer', () => {
  const other = 'to go out (e.g. to a party); to leave'
  for (let seed = 0; seed < 300; seed++) {
    const q = meaningQuestion('kanji:出', '出', 'exit; leave; put out', [other, 'water', 'fire', 'tree', 'gold', 'sky'], seeded(seed))
    expect(q.choices).not.toContain(other)
  }
})

test('the same seed gives the same choices', () => {
  const a = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  const b = meaningQuestion('kanji:木', '木', 'tree; wood', pool, seeded(7))
  expect(a.choices).toEqual(b.choices)
})
