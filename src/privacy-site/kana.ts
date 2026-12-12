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

/** A piece placed in the whole text: its words, and how far its reading may reach to each side, in em. */
export type Placed = { word: number; text: string; reading?: string; start: number; end: number }

const isKana = (c = '') => /[\u3041-\u309F\u30A0-\u30FF]/u.test(c)
/** Marks whose right half is empty (、。）」』) or whose left half is (（「『). */
const OPEN_AFTER = '、。）」』'
const OPEN_BEFORE = '（「『'

/**
 * Lays out the whole text, word by word, and works out the most each reading may reach over its
 * neighbours, the Designer's rule:
 * - over a hiragana or katakana beside it, up to one reading character (0.6em), or 0.4em when a
 *   single kana sits between two readings, so the two never meet;
 * - over the empty half of 、。）」』 before it, or of （「『 after it (0.5em);
 * - never over a kanji, a digit, Latin letters or another reading.
 * Kana.tsx then measures the real room on screen and keeps line starts and ends as they are.
 */
export function placeAll(text: string): Placed[] {
  const words = text.split('|').map(laidOut)
  const flat: { word: number; text: string; reading?: string; at: number }[] = []
  let at = 0
  words.forEach((pieces, word) =>
    pieces.forEach(([t, r]) => {
      flat.push({ word, text: t, reading: r, at })
      at += [...t].length
    }),
  )
  const chars = [...plain(text)]
  const rubyEnds = new Set(flat.filter((p) => p.reading).map((p) => p.at + [...p.text].length - 1))
  const rubyStarts = new Set(flat.filter((p) => p.reading).map((p) => p.at))
  return flat.map(({ word, text: t, reading, at: from }) => {
    if (!reading) return { word, text: t, start: 0, end: 0 }
    const to = from + [...t].length
    const before = chars[from - 1]
    const after = chars[to]
    const start = isKana(before) ? (rubyEnds.has(from - 2) ? 0.4 : RT) : before && OPEN_AFTER.includes(before) ? 0.5 : 0
    const end = isKana(after) ? (rubyStarts.has(to + 1) ? 0.4 : RT) : after && OPEN_BEFORE.includes(after) ? 0.5 : 0
    return { word, text: t, reading, start, end }
  })
}

/** The text without its readings, as it's copied, translated and read aloud. */
export const plain = (text: string) => text.replaceAll('|', '').replace(BASE, '$1')
