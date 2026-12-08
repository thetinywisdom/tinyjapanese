import { useEffect, useSyncExternalStore } from 'react'
import course from './course'
import { JLPT_LEVELS, type Course, type JlptLevel, type Word } from './types'

/** The levels with lessons, in teaching order. N5 ships in the main bundle; the rest load when needed. */
export const COURSE_LEVELS: readonly JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

const loaders: Partial<Record<JlptLevel, () => Promise<{ default: unknown }>>> = {
  N4: () => import('./data/course-n4.json'),
  N3: () => import('./data/course-n3.json'),
  N2: () => import('./data/course-n2.json'),
  N1: () => import('./data/course-n1.json'),
}

let loaded = false
let pending: Promise<void> | null = null
const listeners = new Set<() => void>()

/** Adds a level’s course to the one course everything reads, keeping the levels in order. */
function add(c: Course) {
  course.kanji.push(...c.kanji)
  course.words.push(...c.words)
  Object.assign(course.covered, c.covered)
  Object.assign(course.coveredWords, c.coveredWords)
  Object.assign(course.examples, c.examples)
}

/** Loads N4 to N1 into the course, once. A failed load can be tried again. */
export function loadAllLevels(): Promise<void> {
  pending ??= Promise.all(COURSE_LEVELS.slice(1).map((l) => loaders[l]!()))
    .then((mods) => {
      for (const m of mods) add(m.default as Course)
      loaded = true
      listeners.forEach((l) => l())
    })
    .catch((err) => {
      pending = null
      throw err
    })
  return pending
}

export const allLevelsLoaded = () => loaded

/** True once every level is in the course; starts loading them when `needed`. */
export function useAllLevels(needed = true): boolean {
  const ready = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => loaded,
  )
  useEffect(() => {
    // A failed load (offline on a first visit) leaves the N5 course as it is.
    if (needed) loadAllLevels().catch(() => {})
  }, [needed])
  return ready
}

const levelIndex = (l: JlptLevel) => JLPT_LEVELS.indexOf(l)
const kanjiLevel = new Map<string, JlptLevel>()

/** The course a word is taught in: the later of its own level and its hardest kanji’s. */
export function courseLevelOfWord(w: Word): JlptLevel {
  if (kanjiLevel.size !== course.kanji.length) {
    kanjiLevel.clear()
    for (const k of course.kanji) kanjiLevel.set(k.char, k.level)
  }
  return JLPT_LEVELS[Math.max(levelIndex(w.level), ...w.kanji.map((c) => levelIndex(kanjiLevel.get(c) ?? 'N5')))]
}

/** True when a learner’s progress reaches past N5, so the later levels must load before lessons can be picked. */
export function needsAllLevels(progress: { settings: { startLevel: string | null }; items: Record<string, unknown> }): boolean {
  const start = progress.settings.startLevel
  if (start && start !== 'kana' && start !== 'N5') return true
  if (loaded) return false
  const n5Kanji = new Set(course.kanji.map((k) => `kanji:${k.char}`))
  const n5Words = new Set(course.words.map((w) => `word:${w.id}`))
  const ids = Object.keys(progress.items)
  if (ids.some((id) => (id.startsWith('kanji:') && !n5Kanji.has(id)) || (id.startsWith('word:') && !n5Words.has(id)))) return true
  return [...n5Kanji].every((id) => id in progress.items)
}
