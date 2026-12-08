import { toHiragana } from '@/content/kana'
import type { CourseKanji, Furigana } from '@/content/types'
import type { LessonItem } from './lesson'

/** "5 kanji", "3 kanji and 2 words", "1 word", "5 hiragana". A lesson is all kana or none. */
export function describeItems(items: LessonItem[]): string {
  const form = items.find((i) => i.kind === 'form')
  if (form?.kind === 'form') return `the ${form.form.name}`
  const grammar = items.filter((i) => i.kind === 'grammar').length
  if (grammar) return `${grammar} grammar ${grammar === 1 ? 'pattern' : 'patterns'}`
  const kana = items.filter((i) => i.kind === 'kana')
  if (kana.length) return `${kana.length} ${kana[0].kana.script}`
  const k = items.filter((i) => i.kind === 'kanji').length
  const w = items.length - k
  const words = `${w} ${w === 1 ? 'word' : 'words'}`
  if (!w) return `${k} kanji`
  if (!k) return words
  return `${k} kanji and ${words}`
}

/** A word’s reading over each of its kanji, for its tile (design system: furigana on every kanji). Single kanji have none. */
export const itemFurigana = (i: LessonItem): Furigana | undefined => (i.kind === 'word' ? i.word.furigana : undefined)

export const itemText = (i: LessonItem) =>
  i.kind === 'kanji'
    ? i.kanji.char
    : i.kind === 'kana'
      ? i.kana.char
      : i.kind === 'form'
        ? `〜${i.form.ending}`
        : i.kind === 'exception'
          ? i.exception.verb.word
        : i.kind === 'grammar'
          ? i.pattern.pattern
          : i.word.word

/** A one-line summary of a kanji’s readings: "kun やすむ · on きゅう". */
export function readingSummary(kanji: CourseKanji): string {
  return kanji.readings.map((r) => `${r.kind} ${toHiragana(r.kana)}`).join(' · ')
}

/** Shown once every lesson is learned. */
export const allLearnedText = "You’ve learned every kanji and word. Review keeps them fresh."

/** "Kana", "Kana and kanji", "Kana, kanji and words": a list read aloud, first word capitalized. */
export function listOf(words: string[]): string {
  const s = words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : (words[0] ?? '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
