export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'

export const JLPT_LEVELS: readonly JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

export interface KanjiReading {
  kind: 'on' | 'kun'
  kana: string
  example: { word: string; reading: string; meaning: string | null; furigana?: Furigana } | null
}

export interface KanjiPart {
  char: string
  name: string | null
}

export interface Kanji {
  char: string
  level: JlptLevel
  meaning: string
  readings: KanjiReading[]
  parts: KanjiPart[]
  grade: number | null
  teachable: boolean
}

export interface Word {
  id: string
  word: string
  reading: string
  meaning: string
  level: JlptLevel
  kanji: string[]
  furigana?: Furigana
}

export interface Example {
  ja: string
  en: string
  furigana?: Furigana
}

/** Text split into pieces, each kanji piece with the reading shown over it: [['五', 'ご'], ['時', 'じ'], ['です']]. */
export type Furigana = [text: string, reading?: string][]

export interface Problem {
  severity: 'error' | 'warning'
  code: string
  item: string
  message: string
}

/** The part of an example word a reading covers: characters start..end (end exclusive), said as `sound`. */
export interface Highlight {
  start: number
  end: number
  sound: string
}

export interface CourseKanji extends Kanji {
  /** One per reading, in the same order. */
  highlights: (Highlight | null)[]
}

/** Everything one level’s course shows. */
export interface Course {
  level: JlptLevel
  /** In teaching order. */
  kanji: CourseKanji[]
  /** Words taught as their own items. */
  words: Word[]
  /** Word id → the kanji whose lesson teaches it. */
  covered: Record<string, string>
  /** Word id → the covered word, to show it on Progress. */
  coveredWords: Record<string, { word: string; reading: string; meaning: string; furigana?: Furigana }>
  examples: Record<string, Example[]>
}

/** One kana as the kana course teaches it. */
export interface Kana {
  /** あ, or a combination such as きゃ. */
  char: string
  romaji: string
  script: 'hiragana' | 'katakana'
  /** The first kana of its lesson’s row: か for かきくけこ. */
  row: string
  /** For katakana, the hiragana with the same sound. */
  twin?: string
  /** A word that uses it, written in this script. */
  example: { kana: string; meaning: string } | null
}
