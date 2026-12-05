import { soundVariants } from '@/content/check'
import { toHiragana } from '@/content/kana'
import type { CourseKanji, Furigana, Highlight, Word } from '@/content/types'
import { shuffle, type Rng } from './random'

export interface ReadingQuestion {
  type: 'reading'
  itemId: string
  kanji: string
  word: string
  wordReading: string
  wordMeaning: string
  highlight: Highlight
  /** Readings over the word's kanji; the part asked about hides its own. */
  furigana?: Furigana
  /** Answers that are right: the sound in the word, the stored reading, and for a lone kanji all its readings. */
  accepted: string[]
  /** The kanji's other readings: typing one gets a gentle note, not a miss. */
  others: string[]
}

export interface WordReadingQuestion {
  type: 'word-reading'
  itemId: string
  word: string
  accepted: string[]
  meaning: string
}

export interface MeaningQuestion {
  type: 'meaning'
  itemId: string
  prompt: string
  choices: string[]
  answer: string
  /** Readings over a word prompt. A kanji on its own has several, so it has none. */
  furigana?: Furigana
}

export type Question = ReadingQuestion | WordReadingQuestion | MeaningQuestion

export const kanjiId = (char: string) => `kanji:${char}`
export const wordId = (id: string) => `word:${id}`

export function readingQuestions(k: CourseKanji): ReadingQuestion[] {
  const all = k.readings.map((r) => toHiragana(r.kana))
  return k.readings.flatMap((r, i) => {
    const h = k.highlights[i]
    if (!r.example || !h) return []
    const kana = toHiragana(r.kana)
    const accepted = new Set([h.sound, kana])
    // A kanji on its own takes each reading that stands on its own: not one that needs kana after
    // it (上 alone is never あがる), nor a voiced form heard only inside a word (日 alone is never び).
    if (r.example.word === k.char)
      k.readings.forEach((other, j) => {
        const a = toHiragana(other.kana)
        const span = k.highlights[j]
        const needsKana =
          span !== null &&
          span !== undefined &&
          span.end - span.start > 1 &&
          [...(other.example?.word ?? '')].length === span.end - span.start
        const voiced = all.some((b) => b !== a && soundVariants(b).includes(a))
        if (!needsKana && !voiced) accepted.add(a)
      })
    const others = new Set(all.filter((a) => a !== kana).flatMap((a) => soundVariants(a)))
    for (const a of accepted) others.delete(a)
    return [
      {
        type: 'reading' as const,
        itemId: kanjiId(k.char),
        kanji: k.char,
        word: r.example.word,
        wordReading: r.example.reading,
        wordMeaning: r.example.meaning ?? '',
        highlight: h,
        furigana: r.example.furigana,
        accepted: [...accepted],
        others: [...others],
      },
    ]
  })
}

/** The words of a meaning as a learner reads them: "to leave" and "leave (a place)" are both "leave". */
const meaningWords = (m: string) =>
  m
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[;,]/)
    .map((x) => x.trim().replace(/^to /, ''))
    .filter(Boolean)

/** The right meaning plus three others, never two that share a word. */
export function meaningQuestion(itemId: string, prompt: string, answer: string, pool: string[], rng: Rng): MeaningQuestion {
  const used = new Set(meaningWords(answer))
  const picked: string[] = []
  for (const m of shuffle([...new Set(pool)], rng)) {
    if (picked.length === 3) break
    const ws = meaningWords(m)
    if (m === answer || ws.some((w) => used.has(w))) continue
    picked.push(m)
    for (const w of ws) used.add(w)
  }
  return { type: 'meaning', itemId, prompt, choices: shuffle([answer, ...picked], rng), answer }
}

export function wordQuestions(w: Word, pool: string[], rng: Rng): Question[] {
  const id = wordId(w.id)
  return [
    { type: 'word-reading', itemId: id, word: w.word, accepted: [toHiragana(w.reading)], meaning: w.meaning },
    { ...meaningQuestion(id, w.word, w.meaning, pool, rng), furigana: w.furigana },
  ]
}
