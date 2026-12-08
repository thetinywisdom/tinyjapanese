import { JLPT_LEVELS, type Furigana, type JlptLevel } from './types'
import verbs from './data/verbs.json'

export type VerbGroup = 'ru' | 'u' | 'irregular'

export interface Verb {
  id: string
  word: string
  reading: string
  /** The first sense only, so it fits under the verb. */
  meaning: string
  group: VerbGroup
  /** N5 for the core verbs; higher verbs join practice once the learner reaches their level. */
  level: JlptLevel
  furigana: Furigana
}

const isKana = (c: string) => /[\u3040-\u30ff]/u.test(c)

/** The kanji at the front read as the reading minus the kana ending they share: 食べる, たべる → 食 (た) べる. */
export function verbFurigana(word: string, reading: string): Furigana {
  const chars = [...word]
  let i = chars.length
  while (i > 0 && isKana(chars[i - 1])) i--
  if (i === 0) return [[word]]
  const tail = chars.slice(i).join('')
  return [[chars.slice(0, i).join(''), reading.slice(0, reading.length - tail.length)], [tail]]
}

/** Every verb that forms are practised on (built by scripts/build-verbs.ts). */
export const ALL_VERBS: Verb[] = verbs.map((v) => ({
  ...v,
  group: v.group as VerbGroup,
  level: v.level as JlptLevel,
  furigana: verbFurigana(v.word, v.reading),
}))

/** The common N5 verbs: the teach cards and placement use these. */
export const VERBS: Verb[] = ALL_VERBS.filter((v) => v.level === 'N5')

/** The verbs to practise on for a learner at this level: the N5 ones plus every higher verb up to it. */
export const verbsUpTo = (level: JlptLevel): Verb[] => ALL_VERBS.filter((v) => JLPT_LEVELS.indexOf(v.level) <= JLPT_LEVELS.indexOf(level))

export const verbByWord = (w: string) => ALL_VERBS.find((v) => v.word === w)
