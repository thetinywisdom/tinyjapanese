import { JLPT_LEVELS, type Course, type JlptLevel } from '@/content/types'
import type { Progress } from '@/lib/progress/types'
import { counts, currentLevel } from './counts'
import { grammarCounts, grammarUpNext, grammarWait } from './grammar'
import { FORMS, formId } from './verbs'

/** The two paths that can fall behind the kanji path. */
export type Area = 'verbs' | 'grammar'

/** Where a path stands: the JLPT level it is working through, and how many of that level are learned. */
interface Standing {
  level: JlptLevel
  learned: number
}

/** The first 8 verb forms are N5, the last 8 are N4. */
const FORM_LEVELS: [JlptLevel, typeof FORMS][] = [
  ['N5', FORMS.slice(0, 8)],
  ['N4', FORMS.slice(8)],
]

/** Verb forms: N5 while any of the first 8 is unlearned, N4 while any of the last 8 is; null once all 16 are learned. */
export function verbsStanding(progress: Pick<Progress, 'items'>): Standing | null {
  for (const [level, forms] of FORM_LEVELS) {
    const learned = forms.filter((f) => formId(f.key) in progress.items).length
    if (learned < forms.length) return { level, learned }
  }
  return null
}

/** Grammar: the level of the next pattern to learn; null once every pattern is learned. */
export function grammarStanding(progress: Pick<Progress, 'items'>): Standing | null {
  const next = grammarUpNext(progress)
  return next
    ? {
        level: next.level,
        learned: grammarCounts(progress, next.level).learned,
      }
    : null
}

const rank = (l: JlptLevel) => JLPT_LEVELS.indexOf(l)

/** Behind: 2 or more levels below the kanji, or 1 below with nothing of that level learned yet. */
const isBehind = (s: Standing | null, kanji: JlptLevel) => {
  if (!s) return false
  const gap = rank(kanji) - rank(s.level)
  return gap >= 2 || (gap === 1 && s.learned === 0)
}

/**
 * Which path Today puts first, ahead of Learn new, or null when none is behind (Today then looks as usual).
 * Never while the learner is still on kana. When both are behind, the lower level leads, then the one with fewer of
 * that level learned, then Verb forms. Grammar never leads while its next pattern waits for a verb form: Verb forms do.
 * Level-check knowns count as learned: they are in progress.items like the rest.
 */
export function furthestBehind(course: Course, progress: Progress): Area | null {
  const { kanaLearned, kanaTotal } = counts(course, progress)
  if (progress.settings.startLevel === 'kana' && kanaLearned < kanaTotal) return null
  const kanji = currentLevel(course, progress)
  const verbs = verbsStanding(progress)
  const grammar = grammarStanding(progress)
  const behind = {
    verbs: isBehind(verbs, kanji),
    grammar: isBehind(grammar, kanji),
  }
  let lead: Area | null = null
  if (behind.verbs && behind.grammar) {
    const v = verbs!
    const g = grammar!
    lead = rank(g.level) < rank(v.level) || (g.level === v.level && g.learned < v.learned) ? 'grammar' : 'verbs'
  } else if (behind.verbs) lead = 'verbs'
  else if (behind.grammar) lead = 'grammar'
  // The guard: a pattern that waits for a form can't be taught yet, so the forms go first.
  if (lead === 'grammar' && grammarWait(progress)) lead = 'verbs'
  return lead
}
