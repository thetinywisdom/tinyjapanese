import kana from '@/content/kana-course'
import type { Course } from '@/content/types'
import type { Progress } from '@/lib/progress/types'
import { kanaId, kanjiId, wordId } from './questions'

/** How far the learner is through the course. Ids the course doesn't know are ignored. */
export function counts(course: Course, progress: Progress) {
  const has = (id: string) => id in progress.items
  const kanjiLearned = course.kanji.filter((k) => has(kanjiId(k.char))).length
  const taught = course.words.filter((w) => has(wordId(w.id))).length
  const covered = Object.values(course.covered).filter((c) => has(kanjiId(c))).length
  return {
    kanjiLearned,
    kanjiTotal: course.kanji.length,
    wordsKnown: taught + covered,
    wordsTotal: course.words.length + Object.keys(course.covered).length,
    kanaLearned: kana.filter((k) => has(kanaId(k.char))).length,
    kanaTotal: kana.length,
  }
}
