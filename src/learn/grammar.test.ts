import { GRAMMAR_INDEX, grammarNow, loadGrammar } from '@/content/grammar'
import { emptyProgress } from '@/lib/progress/store'
import { learnItem } from './schedule'
import { grammarId, grammarQuestions, nextGrammar, splitFurigana } from './grammar'
import { seeded } from './random'

test('the index lists every pattern in teaching order, N5 first', () => {
  expect(GRAMMAR_INDEX).toHaveLength(579)
  expect(GRAMMAR_INDEX[0]).toEqual({ id: 'n5-desu', level: 'N5', pattern: '〜です' })
  expect(GRAMMAR_INDEX.findIndex((p) => p.level === 'N4')).toBe(94)
  expect(GRAMMAR_INDEX.findIndex((p) => p.level === 'N3')).toBe(215)
  expect(GRAMMAR_INDEX.filter((p) => p.level === 'N3')).toHaveLength(131)
  expect(GRAMMAR_INDEX.findIndex((p) => p.level === 'N2')).toBe(346)
  expect(GRAMMAR_INDEX.filter((p) => p.level === 'N2')).toHaveLength(156)
})

test('the full patterns load on demand', async () => {
  expect(grammarNow()).toBeNull()
  const all = await loadGrammar()
  expect(grammarNow()).toBe(all)
  expect(all[0].examples[0]).toMatchObject({ ja: '私は学生です。', form: 'です', at: 4 })
})

test('furigana splits around a part of the sentence', () => {
  const f: [string, string?][] = [['私', 'わたし'], ['は'], ['学', 'がく'], ['生', 'せい'], ['です。']]
  expect(splitFurigana(f, 4, 6)).toEqual([[['私', 'わたし'], ['は'], ['学', 'がく'], ['生', 'せい']], [['です']], [['。']]])
})

test('the next lesson is the next three patterns not learned yet', () => {
  const p = { ...emptyProgress(), items: { [grammarId('n5-desu')]: learnItem(grammarId('n5-desu'), 1) } }
  expect(nextGrammar(p).map((x) => x.id)).toEqual(['n5-dewa-arimasen', 'n5-deshita', 'n5-da'])
})

test('a pattern is practiced with its blank sentence and its meaning', async () => {
  const all = await loadGrammar()
  const [blank, meaning] = grammarQuestions(all[0], all, seeded(1))
  expect(blank).toMatchObject({ type: 'grammar-blank', itemId: 'grammar:n5-desu', answer: 'です', en: 'I am a student.' })
  expect(blank.type === 'grammar-blank' && [...blank.choices].sort()).toEqual(['たい', 'です', 'ます', 'ません'])
  expect(meaning).toMatchObject({ type: 'meaning', itemId: 'grammar:n5-desu', prompt: '〜です', answer: 'is, am, are (polite)' })
  expect(meaning.type === 'meaning' && meaning.choices).toHaveLength(4)
})

test('a learned pattern comes back in review: the gap one time, the meaning the next', async () => {
  await loadGrammar()
  const { courseItem, reviewQuestions } = await import('./lesson')
  const course = (await import('@/content/course')).default
  const item = courseItem(course, 'grammar:n5-desu')
  expect(item).toMatchObject({ kind: 'grammar', id: 'grammar:n5-desu' })
  const first = reviewQuestions(item!, { ...learnItem('grammar:n5-desu', 1), reviews: 0 }, course, seeded(1))
  const second = reviewQuestions(item!, { ...learnItem('grammar:n5-desu', 1), reviews: 1 }, course, seeded(1))
  expect(first.map((q) => q.type)).toEqual(['grammar-blank'])
  expect(second.map((q) => q.type)).toEqual(['meaning'])
})

test('every kanji in a pattern, its attach line and its note has a reading', async () => {
  const all = await loadGrammar()
  const kanji = /[\u3400-\u9fff]/
  for (const p of GRAMMAR_INDEX) if (kanji.test(p.pattern)) expect(p.furigana, p.pattern).toBeDefined()
  for (const p of all) {
    if (kanji.test(p.attach)) expect(p.attachFurigana, p.attach).toBeDefined()
    if (p.note && kanji.test(p.note)) expect(p.noteFurigana, p.note).toBeDefined()
    for (const f of [p.attachFurigana, p.noteFurigana]) for (const [t, r] of f ?? []) if (kanji.test(t)) expect(r, t).toBeTruthy()
  }
})
