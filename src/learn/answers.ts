import { toKana } from 'wanakana'
import { toHiragana } from '@/content/kana'
import type { ReadingQuestion, WordReadingQuestion } from './questions'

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
  return toHiragana(toKana(plain))
}

function distance(a: string, b: string): number {
  const x = [...a]
  const y = [...b]
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j)
  for (let i = 1; i <= x.length; i++) {
    const row = [i]
    for (let j = 1; j <= y.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
    prev = row
  }
  return prev[y.length]
}

export function judgeReading(typed: string, q: ReadingQuestion | WordReadingQuestion): Verdict {
  const expected = q.type === 'reading' ? q.highlight.sound : q.accepted[0]
  const a = toAnswerKana(typed)
  if (a && q.accepted.includes(a)) return { kind: 'right', sound: expected }
  // Typing the whole word (ごじ for the 五 in 五時) shows the part was read right too.
  if (a && q.type === 'reading' && a === toHiragana(q.wordReading)) return { kind: 'right', sound: expected }
  if (a && q.type === 'reading' && q.others.includes(a)) return { kind: 'other-reading', expected }
  if (a && [...expected].length >= 2 && distance(a, expected) === 1) return { kind: 'close', expected }
  return { kind: 'wrong', expected }
}
