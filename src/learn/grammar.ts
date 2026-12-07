import { GRAMMAR_INDEX, type GrammarPattern } from '@/content/grammar'
import type { Furigana } from '@/content/types'
import { meaningQuestion, type Question } from './questions'
import { shuffle, type Rng } from './random'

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

/** The next patterns to teach, in order: those not learned yet. */
export function nextGrammar(progress: { items: Record<string, unknown> }, size = 3) {
  return GRAMMAR_INDEX.filter((p) => !(grammarId(p.id) in progress.items)).slice(0, size)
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
