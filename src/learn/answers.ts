import { toKana } from 'wanakana'
import { toHiragana } from '@/content/kana'
import type { KanaSoundQuestion, ReadingQuestion, WordReadingQuestion } from './questions'

export type Verdict =
  | { kind: 'right'; sound: string }
  | { kind: 'other-reading'; expected: string }
  | { kind: 'close'; expected: string }
  | { kind: 'wrong'; expected: string }

/**
 * What the learner typed, as hiragana: romaji in any case, katakana or hiragana. What a phone
 * keyboard adds on its own goes first: full-width letters, spaces, a full stop at the end.
 */
export function toAnswerKana(typed: string): string {
  const plain = typed
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[。、.,!?]+$/u, '')
    // A Japanese keyboard takes "nn" for ん; at the very end, so does the learner.
    .replace(/nn$/, 'n')
  return toHiragana(toKana(plain))
}

/** Kana whose only job is to lengthen a sound: a long vowel, or the small っ before a doubled one. */
const LENGTHENERS = new Set(['あ', 'い', 'う', 'え', 'お', 'ー', 'っ'])

/** True when two answers differ only by one long vowel or small っ, added, dropped or swapped for つ. */
function lengthOnly(a: string, b: string): boolean {
  const [x, y] = [[...a], [...b]]
  if (Math.abs(x.length - y.length) === 1) {
    const [short, long] = x.length < y.length ? [x, y] : [y, x]
    return long.some((c, i) => LENGTHENERS.has(c) && [...long.slice(0, i), ...long.slice(i + 1)].join('') === short.join(''))
  }
  if (x.length !== y.length) return false
  const diff = x.flatMap((c, i) => (c === y[i] ? [] : [[c, y[i]].sort().join('')]))
  return diff.length === 1 && diff[0] === 'っつ'
}

export function judgeReading(typed: string, q: ReadingQuestion | WordReadingQuestion | KanaSoundQuestion): Verdict {
  const expected = q.type === 'reading' ? q.highlight.sound : q.accepted[0]
  const a = toAnswerKana(typed)
  if (a && q.accepted.includes(a)) return { kind: 'right', sound: expected }
  // Typing the whole word (ごじ for the 五 in 五時) shows the part was read right too.
  if (a && q.type === 'reading' && a === toHiragana(q.wordReading)) return { kind: 'right', sound: expected }
  if (a && q.type === 'reading' && q.others.includes(a)) return { kind: 'other-reading', expected }
  if (a && lengthOnly(a, expected)) return { kind: 'close', expected }
  return { kind: 'wrong', expected }
}
