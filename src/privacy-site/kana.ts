import { groupRun } from '@/components/learn/Ruby'

/** One piece of a word: text, with a reading when it's kanji (a number before 日 shares one reading). */
export type Piece = [text: string, reading?: string]

const BASE = /([0-9\p{Script=Han}々]+)\[([^\]]+)\]/gu

/** Splits "外[がい]部[ぶ]送[そう]信[しん]" into pieces. A reading belongs to the kanji (and digits) just before it. */
export function pieces(word: string): Piece[] {
  const out: Piece[] = []
  let at = 0
  for (const m of word.matchAll(BASE)) {
    if (m.index > at) out.push([word.slice(at, m.index)])
    out.push([m[1], m[2]])
    at = m.index + m[0].length
  }
  if (at < word.length) out.push([word.slice(at)])
  return out
}

/** Readings are drawn at 0.6 of the text's size (kana.css). */
const RT = 0.6

/**
 * Neighbouring kanji keep their own readings where they fit; where a reading is wider than its kanji it
 * shares the run's room, as the app's furigana do (groupRun), so no kanji is pushed apart.
 */
export function laidOut(word: string): Piece[] {
  const out: Piece[] = []
  let run: Piece[] = []
  const flush = () => (out.push(...groupRun(run, 1, RT)), (run = []))
  for (const p of pieces(word)) {
    if (p[1]) run.push(p)
    else {
      if (run.length) flush()
      out.push(p)
    }
  }
  if (run.length) flush()
  return out
}

/**
 * How far a reading may reach over the kana beside it, in em: the part of it wider than its kanji, up to
 * half a reading's character, as Japanese typesetting allows. Only beside kana in the same word, so a
 * reading never runs past the start or end of a line.
 */
export function overhang([t, r]: Piece): number {
  if (!r) return 0
  const extra = ([...r].length * RT - [...t].length) / 2
  return Math.round(Math.min(Math.max(extra, 0), RT / 2) * 100) / 100
}

/** The text without its readings, as it's copied, translated and read aloud. */
export const plain = (text: string) => text.replaceAll('|', '').replace(BASE, '$1')
