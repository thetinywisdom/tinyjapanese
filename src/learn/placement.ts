import kana from '@/content/kana-course'
import type { Course, JlptLevel } from '@/content/types'
import type { StartLevel } from '@/lib/progress/types'
import { shuffle, type Rng } from './random'

export const STAGE_SIZE = 8
/** Right answers out of 8 that pass a stage. */
export const PASS_MARK = 6

export type Stage = 'kana' | JlptLevel

/** One placement question: no teaching, no feedback; "Not sure" is always there too. */
export interface PlacementQuestion {
  prompt: string
  choices: string[]
  answer: string
}

function ask(prompt: string, answer: string, pool: string[], rng: Rng): PlacementQuestion {
  const others = shuffle([...new Set(pool.filter((p) => p !== answer))], rng).slice(0, 3)
  return { prompt, answer, choices: shuffle([answer, ...others], rng) }
}

/** Eight questions for a stage: kana and their sounds, or a level's kanji and their meanings. */
export function placementStage(stage: Stage, course: Course, rng: Rng): PlacementQuestion[] {
  if (stage === 'kana') {
    // Single kana only, half of each script: enough to tell who can read them.
    const single = kana.filter((k) => [...k.char].length === 1)
    const pick = (script: string) =>
      shuffle(
        single.filter((k) => k.script === script),
        rng,
      ).slice(0, STAGE_SIZE / 2)
    const sounds = single.map((k) => k.romaji)
    return shuffle([...pick('hiragana'), ...pick('katakana')], rng).map((k) => ask(k.char, k.romaji, sounds, rng))
  }
  const level = course.kanji.filter((k) => k.level === stage)
  const meanings = level.map((k) => k.meaning)
  return shuffle(level, rng)
    .slice(0, STAGE_SIZE)
    .map((k) => ask(k.char, k.meaning, meanings, rng))
}

/** Where to start: the first stage below the pass mark; past every stage, the last one. */
export function suggestStart(results: { stage: Stage; right: number }[]): { start: StartLevel; passedAll: boolean } {
  const failed = results.find((r) => r.right < PASS_MARK)
  if (failed) return { start: failed.stage, passedAll: false }
  return { start: results[results.length - 1].stage, passedAll: true }
}
