import type { Course } from '@/content/types'
import type { ItemProgress } from '@/lib/progress/types'
import { kanjiId } from './questions'
import { DAY, LADDER } from './schedule'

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
