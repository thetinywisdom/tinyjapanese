/**
 * Today's order (bet 1): the Product Lead's 9 cases. A path falls behind the kanji when it is 2 or more levels below,
 * or 1 below with nothing of that level learned; the one furthest back goes first.
 */
import { GRAMMAR_INDEX } from '@/content/grammar'
import { loadAllLevels } from '@/content/levels'
import course from '@/content/course'
import type { StartLevel } from '@/lib/progress/types'
import { emptyProgress } from '@/lib/progress/store'
import { furthestBehind } from './behind'
import { grammarId, grammarWait, nextGrammar } from './grammar'
import { learnAll } from './schedule'
import { FORMS, formId, type FormKey } from './verbs'

beforeAll(() => loadAllLevels())

const FIRST_8 = FORMS.slice(0, 8).map((f) => f.key)
const N5_GRAMMAR = GRAMMAR_INDEX.filter((p) => p.level === 'N5').map((p) => p.id)

/** A learner placed at `start`, with these forms and grammar patterns learned (or known from a level check). */
function learner(start: StartLevel, forms: FormKey[] = [], grammar: string[] = []) {
  const p = emptyProgress()
  return {
    ...p,
    settings: { ...p.settings, startLevel: start },
    items: learnAll({}, [...forms.map(formId), ...grammar.map(grammarId)], 1),
  }
}
/** The next grammar lesson, as Today and the Grammar page offer it, saved as learned. */
const afterGrammarLesson = (p: ReturnType<typeof learner>) => ({
  ...p,
  items: learnAll(
    p.items,
    nextGrammar(p).map((x) => grammarId(x.id)),
    2,
  ),
})

test('1. kanji at N5: nothing is behind, so Today looks as usual', () => {
  expect(furthestBehind(course, learner('N5'))).toBeNull()
  expect(furthestBehind(course, learner('N5', ['masu'], ['n5-desu']))).toBeNull()
})

test('2. placed at N4 with no forms and no grammar: Verb forms go first', () => {
  expect(furthestBehind(course, learner('N4'))).toBe('verbs')
})

test('3. the same after one form: Grammar goes first, then after one grammar lesson, Today is as usual', () => {
  const p = learner('N4', ['masu'])
  expect(furthestBehind(course, p)).toBe('grammar')
  expect(furthestBehind(course, afterGrammarLesson(p))).toBeNull()
})

test('4. placed at N3 with no forms and no grammar: the two take turns by how many are learned', () => {
  let p = learner('N3')
  expect(furthestBehind(course, p)).toBe('verbs')
  p = { ...p, items: learnAll(p.items, [formId('masu')], 2) }
  expect(furthestBehind(course, p)).toBe('grammar')
  p = afterGrammarLesson(p)
  expect(furthestBehind(course, p)).toBe('verbs')
})

test('5. placed at N2 with the first 8 forms and grammar at N4: both 2 levels back, none learned, so Verb forms', () => {
  expect(furthestBehind(course, learner('N2', FIRST_8, N5_GRAMMAR))).toBe('verbs')
})

test('6. Grammar would go first by count, but its next pattern waits for a form, so Verb forms go first', () => {
  // N4 forms: potential, tara and ba learned; volitional not. N4 grammar: one learned; the next, the volitional, waits.
  const p = learner('N2', [...FIRST_8, 'potential', 'tara', 'ba'], [...N5_GRAMMAR, 'n4-yotei'])
  expect(grammarWait(p)?.pattern.id).toBe('n4-volitional')
  expect(grammarWait(p)?.forms.map((f) => f.key)).toEqual(['volitional'])
  expect(furthestBehind(course, p)).toBe('verbs')
  // Once the volitional is learned, nothing waits, and Grammar (1 learned against 4) goes first.
  expect(
    furthestBehind(course, {
      ...p,
      items: learnAll(p.items, [formId('volitional')], 2),
    }),
  ).toBe('grammar')
})

test('7. even levels, reaching pattern 29 with no forms: no grammar lesson, the pattern waits for its form', () => {
  const first28 = GRAMMAR_INDEX.slice(0, 28).map((p) => p.id)
  const p = learner('N5', [], first28)
  expect(GRAMMAR_INDEX[28].id).toBe('n5-qword-mo')
  expect(nextGrammar(p)).toEqual([])
  expect(grammarWait(p)?.pattern.id).toBe('n5-qword-mo')
  expect(grammarWait(p)?.forms.map((f) => f.key)).toEqual(['masen'])
  expect(furthestBehind(course, p)).toBeNull()
})

test('8. every form learned and no pattern left: never behind', () => {
  const p = learner(
    'N1',
    FORMS.map((f) => f.key),
    GRAMMAR_INDEX.map((x) => x.id),
  )
  expect(furthestBehind(course, p)).toBeNull()
})

test('9. still on kana: no change', () => {
  expect(furthestBehind(course, learner('kana'))).toBeNull()
})

test('a grammar lesson stops before a pattern that waits for a form, and goes on once the form is learned', () => {
  const p = learner(
    'N5',
    [],
    GRAMMAR_INDEX.slice(0, 26).map((x) => x.id),
  )
  expect(nextGrammar(p).map((x) => x.id)).toEqual(GRAMMAR_INDEX.slice(26, 28).map((x) => x.id))
  expect(grammarWait(p)).toBeNull()
  const withMasen = { ...p, items: learnAll(p.items, [formId('masen')], 2) }
  expect(nextGrammar(withMasen).map((x) => x.id)).toEqual(GRAMMAR_INDEX.slice(26, 29).map((x) => x.id))
})
