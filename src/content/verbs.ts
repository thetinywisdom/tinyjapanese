import type { Furigana } from './types'
import verbs from './data/verbs.json'

export type VerbGroup = 'ru' | 'u' | 'irregular'

export interface Verb {
  id: string
  word: string
  reading: string
  /** The first sense only, so it fits under the verb. */
  meaning: string
  group: VerbGroup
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

/** Common N5 verbs to practice verb forms on (built by scripts/build-verbs.ts). */
export const VERBS: Verb[] = verbs.map((v) => ({
  ...v,
  group: v.group as VerbGroup,
  furigana: verbFurigana(v.word, v.reading),
}))

export const verbByWord = (w: string) => VERBS.find((v) => v.word === w)
