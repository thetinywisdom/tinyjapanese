import kana from '@/content/kana-course'
import { verbsUpTo, type Verb } from '@/content/verbs'
import { COURSE_LEVELS, courseLevelOfWord } from '@/content/levels'
import { JLPT_LEVELS, type Course, type JlptLevel } from '@/content/types'
import type { Progress } from '@/lib/progress/types'
import { kanaId, kanjiId, wordId } from './questions'

/** How far the learner is through one level of the course (N5 unless said). Ids the course doesn’t know are ignored. */
export function counts(course: Course, progress: Progress, level: JlptLevel = 'N5') {
  const has = (id: string) => id in progress.items
  const levelKanji = course.kanji.filter((k) => k.level === level)
  const inLevel = new Set(levelKanji.map((k) => k.char))
  const words = course.words.filter((w) => courseLevelOfWord(w) === level)
  const covered = Object.values(course.covered).filter((c) => inLevel.has(c))
  return {
    kanjiLearned: levelKanji.filter((k) => has(kanjiId(k.char))).length,
    kanjiTotal: levelKanji.length,
    wordsKnown: words.filter((w) => has(wordId(w.id))).length + covered.filter((c) => has(kanjiId(c))).length,
    wordsTotal: words.length + covered.length,
    kanaLearned: kana.filter((k) => has(kanaId(k.char))).length,
    kanaTotal: kana.length,
  }
}

/** The level a learner is working through: the first, from where they started, with a kanji left to learn. */
export function currentLevel(course: Course, progress: Progress): JlptLevel {
  const start = progress.settings.startLevel
  const from = start && start !== 'kana' ? JLPT_LEVELS.indexOf(start) : 0
  const levels = COURSE_LEVELS.filter((l) => JLPT_LEVELS.indexOf(l) >= from && course.kanji.some((k) => k.level === l))
  return levels.find((l) => course.kanji.some((k) => k.level === l && !(kanjiId(k.char) in progress.items))) ?? levels[levels.length - 1] ?? 'N5'
}

/** The verbs to practise forms on: the N5 ones, plus the higher verbs up to the level the learner has reached. */
export const practiceVerbs = (course: Course, progress: Progress): Verb[] => verbsUpTo(currentLevel(course, progress))
