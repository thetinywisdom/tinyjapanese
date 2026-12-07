import { soundVariants } from './check'
import { KANJI_RE, toHiragana } from './kana'
import type { Kanji } from './types'

/** Every way a kanji can be read on its own, with each kun reading’s stems so okurigana can follow it. */
export function candidateReadings(k: Kanji): string[] {
  const out = new Set<string>()
  for (const r of k.readings) {
    const kana = toHiragana(r.kana)
    out.add(kana)
    if (r.kind === 'kun') for (let n = 1; n < kana.length; n++) out.add(kana.slice(0, n))
  }
  return [...out]
}

/**
 * Splits a word’s reading into one segment per character of the word, or null
 * when no split fits. Kana must match themselves; a kanji takes one of its
 * readings (or a sound-changed form of one), longest first; an unknown kanji
 * takes 1–4 kana, and so may any kanji for which `loose` is true, after its
 * own readings have been tried.
 */
export function alignReading(
  word: string,
  reading: string,
  readingsOf: (kanji: string) => string[],
  loose: (kanji: string) => boolean = () => false,
): string[] | null {
  const chars = [...word]
  const target = toHiragana(reading)

  const options = (i: number, at: number): string[] => {
    const c = chars[i]
    const k = c === '々' && i > 0 ? chars[i - 1] : c
    if (!KANJI_RE.test(k)) return [toHiragana(c)]
    const known = [...new Set(readingsOf(k).flatMap((r) => soundVariants(r)))].sort((a, b) => b.length - a.length)
    const any = [4, 3, 2, 1].map((n) => target.slice(at, at + n))
    if (!known.length) return any
    return loose(k) ? [...known, ...any] : known
  }

  const walk = (i: number, at: number): string[] | null => {
    if (i === chars.length) return at === target.length ? [] : null
    const tries = options(i, at)
    for (const seg of tries) {
      if (!seg || !target.startsWith(seg, at)) continue
      const rest = walk(i + 1, at + seg.length)
      if (rest) return [seg, ...rest]
    }
    return null
  }

  return walk(0, 0)
}
