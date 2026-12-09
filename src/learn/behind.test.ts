/**
 * Today's order (bet 1): the Product Lead's cases, word for word. A path falls behind the kanji when it is 2 or more
 * levels below, or 1 below with nothing of that level learned; the one furthest back leads.
 */
import { GRAMMAR_INDEX } from '@/content/grammar'
import { loadAllLevels } from '@/content/levels'
import course from '@/content/course'
import type { StartLevel } from '@/lib/progress/types'
import { emptyProgress } from '@/lib/progress/store'
import { furthestBehind } from './behind'
import { grammarId, grammarWait, nextGrammar } from './grammar'
import { stageItems } from './placement'
import { learnAll } from './schedule'
import { FORMS, formId, type FormKey } from './verbs'

beforeAll(() => loadAllLevels())

const FIRST_8 = FORMS.slice(0, 8).map((f) => f.key)
const N5_GRAMMAR = GRAMMAR_INDEX.filter((p) => p.level === 'N5').map((p) => p.id)

/** A learner placed at `start`, with these forms and grammar patterns learned (or known from a level check). */
function learner(start: StartLevel, forms: FormKey[] = [], grammar: string[] = []) {
  const p = emptyProgress()
  return { ...p, settings: { ...p.settings, startLevel: start }, items: learnAll({}, [...forms.map(formId), ...grammar.map(grammarId)], 1) }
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

test('1. kanji at N5, no forms, no patterns: nothing is behind, so Today is as it is now', () => {
  expect(furthestBehind(course, learner('N5'))).toBeNull()
})

test('2. kanji at N4 (placed there), no forms, no patterns: both behind, 0 against 0, Verb forms lead', () => {
  expect(furthestBehind(course, learner('N4'))).toBe('verbs')
})

test('3. the same after 1 form: Grammar leads; after one grammar lesson, nothing is behind', () => {
  const p = learner('N4', ['masu'])
  expect(furthestBehind(course, p)).toBe('grammar')
  expect(furthestBehind(course, afterGrammarLesson(p))).toBeNull()
})

test('4. kanji at N3, no forms, no patterns: the two lead in turn, by count learned at N5', () => {
  const at = (forms: number, patterns: number) => furthestBehind(course, learner('N3', FIRST_8.slice(0, forms), N5_GRAMMAR.slice(0, patterns)))
  expect(at(0, 0)).toBe('verbs')
  expect(at(1, 0)).toBe('grammar')
  expect(at(1, 3)).toBe('verbs')
  expect(at(2, 3)).toBe('verbs')
  expect(at(3, 3)).toBe('verbs')
  expect(at(4, 3)).toBe('grammar')
  // All of the first 8 learned: Verb forms are at N4, 1 level below with something learned, so Grammar leads.
  expect(at(8, 3)).toBe('grammar')
  expect(at(8, 28)).toBe('grammar')
})

test('5. kanji at N2, the first 8 forms, grammar at N4 with none learned: 0 against 0, Verb forms lead', () => {
  expect(furthestBehind(course, learner('N2', FIRST_8, N5_GRAMMAR))).toBe('verbs')
  // With 2 of the last 8 forms (the potential and the volitional) and no N4 pattern: Grammar leads.
  expect(furthestBehind(course, learner('N2', [...FIRST_8, 'potential', 'volitional'], N5_GRAMMAR))).toBe('grammar')
})

test('6. the guard beats the count: Grammar would lead by count, but its next pattern waits for a form, so Verb forms lead', () => {
  // N4 forms: potential, tara and ba learned; volitional not. N4 grammar: one learned; the next, the volitional, waits.
  const p = learner('N2', [...FIRST_8, 'potential', 'tara', 'ba'], [...N5_GRAMMAR, 'n4-yotei'])
  expect(grammarWait(p)?.pattern.id).toBe('n4-volitional')
  expect(grammarWait(p)?.forms.map((f) => f.key)).toEqual(['volitional'])
  expect(furthestBehind(course, p)).toBe('verbs')
  // Once the volitional is learned, nothing waits, and Grammar (1 learned against 4) leads.
  expect(furthestBehind(course, { ...p, items: learnAll(p.items, [formId('volitional')], 2) })).toBe('grammar')
})

test('7. the guard with even levels: at pattern 29 with no forms, no grammar lesson, and Today keeps its usual order', () => {
  const p = learner(
    'N5',
    [],
    GRAMMAR_INDEX.slice(0, 28).map((x) => x.id),
  )
  expect(GRAMMAR_INDEX[28].id).toBe('n5-qword-mo')
  expect(nextGrammar(p)).toEqual([])
  expect(grammarWait(p)?.pattern.id).toBe('n5-qword-mo')
  expect(grammarWait(p)?.forms.map((f) => f.key)).toEqual(['masen'])
  expect(furthestBehind(course, p)).toBeNull()
})

test('8. a finished area is never behind', () => {
  const allForms = FORMS.map((f) => f.key)
  const allPatterns = GRAMMAR_INDEX.map((x) => x.id)
  expect(furthestBehind(course, learner('N1', allForms, allPatterns))).toBeNull()
  // All 16 forms, no grammar: Verb forms never lead.
  expect(furthestBehind(course, learner('N1', allForms))).toBe('grammar')
  // No pattern left, no forms: Grammar never leads.
  expect(furthestBehind(course, learner('N1', [], allPatterns))).toBe('verbs')
})

test('9. still on kana: Today is as it is now', () => {
  expect(furthestBehind(course, learner('kana'))).toBeNull()
})

test('10. a lesson stops before a waiting pattern (ready, ready, waiting: 2 patterns), and goes on once the form is learned', () => {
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

test('11. a level check still marks any pattern as known, whether or not its form is learned', () => {
  expect(stageItems('grammar', 'N5')).toContain(grammarId('n5-qword-mo'))
  expect(stageItems('grammar', 'N4')).toContain(grammarId('n4-passive'))
})
