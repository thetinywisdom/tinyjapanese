import type { Course } from '@/content/types'
import { GRAMMAR_INDEX } from '@/content/grammar'
import type { ItemProgress, StartLevel } from '@/lib/progress/types'
import { kanjiId } from './questions'
import { DAY, LADDER, learnItem } from './schedule'

/** Where each of the first ten kanji stands: a ladder step, and how many days since it was last seen. */
const STANDING: [streak: number, daysAgo: number][] = [
  [3, 20],
  [3, 22],
  [3, 24],
  [3, 26],
  [1, 5],
  [1, 6],
  [2, 9],
  [5, 2],
  [5, 3],
  [4, 4],
]

/**
 * Made-up practice history, for the preview build only: some kanji well known, some learning,
 * and a review ready in which four are one right answer away from well known.
 */
export function previewHistory(course: Course, now: number): Record<string, ItemProgress> {
  const items = course.kanji.slice(0, STANDING.length).map((k, i): ItemProgress => {
    const [streak, daysAgo] = STANDING[i]
    const intervalDays = LADDER[streak]
    const lastReviewedAt = now - daysAgo * DAY
    return {
      id: kanjiId(k.char),
      learnedAt: lastReviewedAt - 30 * DAY,
      dueAt: lastReviewedAt + intervalDays * DAY,
      intervalDays,
      streak,
      lapses: 0,
      lastReviewedAt,
    }
  })
  return Object.fromEntries(items.map((it) => [it.id, it]))
}

/** Today's states for the bet 1 check, preview build only: which path is behind, and the grammar that waits. */
export const PREVIEW_STATES = {
  'Verb forms behind': { startLevel: 'N4', forms: [], patterns: 0, due: false },
  'Grammar behind': { startLevel: 'N4', forms: ['masu'], patterns: 0, due: false },
  'Grammar behind, review due': { startLevel: 'N4', forms: ['masu'], patterns: 0, due: true },
  'Even levels': { startLevel: 'N4', forms: ['masu'], patterns: 3, due: false },
  'Grammar waits for a form': { startLevel: 'N5', forms: [], patterns: 28, due: false },
} as const

/** The items for one of PREVIEW_STATES: these forms and the first `patterns` grammar patterns, due now or not. */
export function previewState(state: keyof typeof PREVIEW_STATES, now: number): { startLevel: StartLevel; items: Record<string, ItemProgress> } {
  const s = PREVIEW_STATES[state]
  const at = s.due ? now - 2 * DAY : now
  const ids = [...s.forms.map((f) => `form:${f}`), ...GRAMMAR_INDEX.slice(0, s.patterns).map((p) => `grammar:${p.id}`)]
  return { startLevel: s.startLevel, items: Object.fromEntries(ids.map((id) => [id, learnItem(id, at)])) }
}
