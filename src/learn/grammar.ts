import { GRAMMAR_INDEX, type GrammarPattern } from '@/content/grammar'
import type { Furigana } from '@/content/types'
import needsJson from '../../scripts/grammar/form-needs.json'
import { meaningQuestion, type Question } from './questions'
import { shuffle, type Rng } from './random'
import { formByKey, formId, type FormKey, type VerbForm } from './verbs'

/** Pick the form that fills the gap in a sentence. */
export interface GrammarBlankQuestion {
  type: 'grammar-blank'
  itemId: string
  pattern: string
  before: Furigana
  after: Furigana
  en: string
  choices: string[]
  answer: string
}

export const grammarId = (id: string) => `grammar:${id}`

/** Furigana cut at two character positions. Plain kana can be cut anywhere; a piece with a reading stays whole. */
export function splitFurigana(f: Furigana, start: number, end: number): [Furigana, Furigana, Furigana] {
  const parts: [Furigana, Furigana, Furigana] = [[], [], []]
  let pos = 0
  for (const piece of f) {
    const [text, reading] = piece
    const from = pos
    pos += text.length
    if (reading) {
      parts[from < start ? 0 : from < end ? 1 : 2].push(piece)
      continue
    }
    const cuts = [0, Math.max(0, start - from), Math.max(0, end - from), text.length].map((c) => Math.min(c, text.length))
    for (let i = 0; i < 3; i++) if (cuts[i + 1] > cuts[i]) parts[i].push([text.slice(cuts[i], cuts[i + 1])])
  }
  return parts
}

/**
 * The verb forms a pattern is built on (scripts/grammar/form-needs.json, checked by the Language Expert for N5 and N4).
 * A pattern is never offered before every one of them is learned. N3 to N1 patterns have no entries yet: they need none.
 */
const FORM_NEEDS = needsJson as Record<string, FormKey[]>

type Learned = { items: Record<string, unknown> }

/** The forms a pattern still waits for: those it is built on that aren't learned yet, in teaching order. */
export function formsWaitedFor(progress: Learned, patternId: string): VerbForm[] {
  return (FORM_NEEDS[patternId] ?? []).filter((f) => !(formId(f) in progress.items)).map(formByKey)
}

/** The next pattern in teaching order that isn't learned yet, whether or not it waits for a form. */
export const grammarUpNext = (progress: Learned) => GRAMMAR_INDEX.find((p) => !(grammarId(p.id) in progress.items))

/**
 * The next patterns to teach, in order: those not learned yet, up to `size`. Grammar keeps its teaching order, so
 * the lesson stops before a pattern that waits for a verb form (a lesson of 1 or 2 is fine). When the very next
 * pattern waits, there is no lesson: see `grammarWait`.
 */
export function nextGrammar(progress: Learned, size = 3) {
  const out: typeof GRAMMAR_INDEX = []
  for (const p of GRAMMAR_INDEX) {
    if (out.length === size) break
    if (grammarId(p.id) in progress.items) continue
    if (formsWaitedFor(progress, p.id).length) break
    out.push(p)
  }
  return out
}

/** The pattern grammar waits on, and the forms it needs first, when the very next pattern needs a form not learned yet. */
export function grammarWait(progress: Learned) {
  const p = grammarUpNext(progress)
  const forms = p ? formsWaitedFor(progress, p.id) : []
  return p && forms.length ? { pattern: p, forms } : null
}

export function blankQuestion(p: GrammarPattern, rng: Rng): GrammarBlankQuestion {
  const e = p.examples[p.blank.example]
  const [before, , after] = splitFurigana(e.furigana, e.at, e.at + e.form.length)
  return {
    type: 'grammar-blank',
    itemId: grammarId(p.id),
    pattern: p.pattern,
    before,
    after,
    en: e.en,
    choices: shuffle(p.blank.choices, rng),
    answer: p.blank.answer,
  }
}

/** A pattern’s meaning among others of its level. */
export function grammarMeaning(p: GrammarPattern, all: GrammarPattern[], rng: Rng): Question {
  const pool = all.filter((x) => x.level === p.level && x.id !== p.id).map((x) => x.meaning)
  return meaningQuestion(grammarId(p.id), p.pattern, p.meaning, pool, rng)
}

/** Practice straight after teaching: fill the gap, then pick the meaning. */
export function grammarQuestions(p: GrammarPattern, all: GrammarPattern[], rng: Rng): Question[] {
  return [blankQuestion(p, rng), grammarMeaning(p, all, rng)]
}

/** Patterns learned out of a level’s total. */
export function grammarCounts(progress: { items: Record<string, unknown> }, level: string) {
  const ofLevel = GRAMMAR_INDEX.filter((p) => p.level === level)
  return { learned: ofLevel.filter((p) => grammarId(p.id) in progress.items).length, total: ofLevel.length }
}
