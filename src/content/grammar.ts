import { useEffect, useSyncExternalStore } from 'react'
import index from './data/grammar-index.json'
import type { Furigana, JlptLevel } from './types'

export interface GrammarExample {
  ja: string
  en: string
  furigana: Furigana
  /** Where the pattern’s form sits in the sentence, in characters. */
  at: number
  form: string
  /** Tatoeba sentence numbers: the Japanese sentence and its English translation. */
  sourceId: string
  enSourceId: string
}

export interface GrammarPattern {
  id: string
  level: JlptLevel
  pattern: string
  meaning: string
  attach: string
  note: string
  examples: GrammarExample[]
  /** One example with its form left out, and four forms to choose from. */
  blank: { example: number; answer: string; choices: string[] }
}

/** Every pattern’s id, level and name (with furigana when it has kanji), in teaching order. Small, so it ships with the app; the rest loads when needed. */
export const GRAMMAR_INDEX = index as { id: string; level: JlptLevel; pattern: string; furigana?: Furigana }[]
export const GRAMMAR_LEVELS = ['N5', 'N4'] as const

let all: GrammarPattern[] | null = null
let pending: Promise<GrammarPattern[]> | null = null
let failed = false
const listeners = new Set<() => void>()

/** Loads every pattern, once. A failed load can be tried again. */
export function loadGrammar(): Promise<GrammarPattern[]> {
  if (!pending && failed) {
    failed = false
    listeners.forEach((l) => l())
  }
  pending ??= import('./data/grammar.json')
    .then((m) => {
      all = m.default as GrammarPattern[]
      listeners.forEach((l) => l())
      return all
    })
    .catch((err) => {
      pending = null
      failed = true
      listeners.forEach((l) => l())
      throw err
    })
  return pending
}

export const grammarNow = () => all

/** The patterns once loaded, else null; starts loading them when `needed`. */
export function useGrammar(needed = true): GrammarPattern[] | null {
  const ready = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => all,
  )
  useEffect(() => {
    if (needed) loadGrammar().catch(() => {})
  }, [needed])
  return ready
}

/** Whether the last try to load the patterns failed (offline, say), and a way to try again. */
export function useGrammarFailed(): [boolean, () => void] {
  const now = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => failed,
  )
  return [now, () => void loadGrammar().catch(() => {})]
}
