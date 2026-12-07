import { GRAMMAR_INDEX, GRAMMAR_LEVELS, type GrammarPattern } from '@/content/grammar'
import kana from '@/content/kana-course'
import type { Course, Furigana, JlptLevel } from '@/content/types'
import { VERBS, type Verb } from '@/content/verbs'
import type { StartLevel } from '@/lib/progress/types'
import { blankQuestion, grammarId } from './grammar'
import { kanaId, kanjiId } from './questions'
import { shuffle, type Rng } from './random'
import { conjugate, EXCEPTIONS, exceptionId, FORMS, formId, type FormKey } from './verbs'

export const STAGE_SIZE = 8
/** Right answers out of 8 that pass a stage. */
export const PASS_MARK = 6

/** Each area has its own test and its own level: kanji at N3 while grammar is still at N4. */
export type Area = 'kanji' | 'verbs' | 'grammar'
export type Stage = 'kana' | JlptLevel

/** A kana or kanji, shown big: its sound or its meaning. */
export type PickQuestion = { kind: 'pick'; itemId: string; prompt: string; choices: string[]; answer: string }

/** One placement question: no teaching, no feedback; "Not sure" is always there too. */
export type PlacementQuestion =
  | PickQuestion
  /** A verb and a form's name: which of these is that form? */
  | { kind: 'verb'; itemId: string; verb: Verb; formName: string; choices: string[]; answer: string }
  /** A sentence with a gap: which form fills it? */
  | { kind: 'blank'; itemId: string; before: Furigana; after: Furigana; en: string; choices: string[]; answer: string }

function ask(itemId: string, prompt: string, answer: string, pool: string[], rng: Rng): PickQuestion {
  const others = shuffle([...new Set(pool.filter((p) => p !== answer))], rng).slice(0, 3)
  return { kind: 'pick', itemId, prompt, answer, choices: shuffle([answer, ...others], rng) }
}

/** Eight questions for a stage: kana and their sounds, or a level's kanji and their meanings. */
export function placementStage(stage: Stage, course: Course, rng: Rng): PickQuestion[] {
  if (stage === 'kana') {
    // Single kana only, half of each script: enough to tell who can read them.
    const single = kana.filter((k) => [...k.char].length === 1)
    const pick = (script: string) =>
      shuffle(
        single.filter((k) => k.script === script),
        rng,
      ).slice(0, STAGE_SIZE / 2)
    const sounds = single.map((k) => k.romaji)
    return shuffle([...pick('hiragana'), ...pick('katakana')], rng).map((k) => ask(kanaId(k.char), k.char, k.romaji, sounds, rng))
  }
  const level = course.kanji.filter((k) => k.level === stage)
  const meanings = level.map((k) => k.meaning)
  return shuffle(level, rng)
    .slice(0, STAGE_SIZE)
    .map((k) => ask(kanjiId(k.char), k.char, k.meaning, meanings, rng))
}

/** The JLPT level each verb form is usually taught at: the polite and plain forms at N5, the rest at N4. */
export const FORM_LEVEL: Record<FormKey, 'N5' | 'N4'> = Object.fromEntries(FORMS.map((f, i) => [f.key, i < 8 ? 'N5' : 'N4'])) as Record<
  FormKey,
  'N5' | 'N4'
>
export const VERB_STAGES = ['N5', 'N4'] as const

/**
 * One question per form of the level, each on a different verb. The wrong choices are the same
 * verb in other forms, and the mistake of treating it as the other kind of verb.
 */
export function verbStage(level: 'N5' | 'N4', rng: Rng): PlacementQuestion[] {
  const forms = FORMS.filter((f) => FORM_LEVEL[f.key] === level)
  const verbs = shuffle(VERBS, rng)
  return shuffle(
    forms.map((f, i) => {
      const verb = verbs[i % verbs.length]
      const answer = conjugate(verb, f.key).written
      const mistake = verb.group === 'irregular' ? [] : [conjugate({ ...verb, group: verb.group === 'ru' ? 'u' : 'ru' }, f.key).written]
      const otherForms = shuffle(
        FORMS.filter((o) => o.key !== f.key).map((o) => conjugate(verb, o.key).written),
        rng,
      )
      const wrong = [...new Set([...mistake, ...otherForms].filter((w) => w !== answer))].slice(0, 3)
      return { kind: 'verb' as const, itemId: formId(f.key), verb, formName: f.name, answer, choices: shuffle([answer, ...wrong], rng) }
    }),
    rng,
  )
}

export const GRAMMAR_STAGES = GRAMMAR_LEVELS

/** Eight patterns of the level, each a sentence with its form left out. */
export function grammarStage(level: JlptLevel, all: GrammarPattern[], rng: Rng): PlacementQuestion[] {
  return shuffle(
    all.filter((p) => p.level === level),
    rng,
  )
    .slice(0, STAGE_SIZE)
    .map((p) => {
      const q = blankQuestion(p, rng)
      return { kind: 'blank' as const, itemId: q.itemId, before: q.before, after: q.after, en: q.en, choices: q.choices, answer: q.answer }
    })
}

/** Every item a stage stands for: the forms or patterns of that level. Kana and kanji stages only pick where lessons start. */
export function stageItems(area: Area, stage: Stage): string[] {
  // A form's exceptions go with the form that teaches them.
  if (area === 'verbs')
    return FORMS.filter((f) => FORM_LEVEL[f.key] === stage).flatMap((f) => [
      formId(f.key),
      ...EXCEPTIONS.filter((e) => e.lesson === f.key).map((e) => exceptionId(e.key)),
    ])
  if (area === 'grammar') return GRAMMAR_INDEX.filter((p) => p.level === stage).map((p) => grammarId(p.id))
  return []
}

export interface StageResult {
  stage: Stage
  right: number
  /** Items asked and not answered right: these stay to be taught. */
  missed: string[]
}

/** Scores one stage's answers; a missing answer counts as Not sure. */
export function scoreStage(stage: Stage, questions: PlacementQuestion[], answers: (string | null | undefined)[]): StageResult {
  const missed = questions.filter((q, i) => answers[i] !== q.answer).map((q) => q.itemId)
  return { stage, right: questions.length - missed.length, missed }
}

/**
 * What passing counts as learned: every form or pattern of each stage passed, except the ones
 * the learner missed, which lessons still teach.
 */
export function placedItems(area: Area, results: StageResult[]): string[] {
  return results
    .filter((r) => r.right >= PASS_MARK)
    .flatMap((r) => {
      // A missed form keeps its exceptions to be taught with it.
      const missed = new Set([...r.missed, ...EXCEPTIONS.filter((e) => r.missed.includes(formId(e.lesson))).map((e) => exceptionId(e.key))])
      return stageItems(area, r.stage).filter((id) => !missed.has(id))
    })
}

/** Where to start: the first stage below the pass mark; past every stage, the last one. */
export function suggestStart(results: { stage: Stage; right: number }[]): { start: StartLevel; passedAll: boolean } {
  const failed = results.find((r) => r.right < PASS_MARK)
  if (failed) return { start: failed.stage, passedAll: false }
  return { start: results[results.length - 1].stage, passedAll: true }
}
