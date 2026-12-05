export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'

export const JLPT_LEVELS: readonly JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

export interface KanjiReading {
  kind: 'on' | 'kun'
  kana: string
  example: { word: string; reading: string } | null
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
}

export interface Example {
  ja: string
  en: string
}

export interface Problem {
  severity: 'error' | 'warning'
  code: string
  item: string
  message: string
}
