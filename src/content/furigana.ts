import { alignReading } from './align'
import { KANJI_RE, toHiragana } from './kana'
import type { Furigana } from './types'

export type { Furigana }

const hasKanji = (s: string) => [...s].some((c) => KANJI_RE.test(c))

/** Joins neighbouring pieces that have no reading. */
function tidy(f: Furigana): Furigana {
  const out: Furigana = []
  for (const [text, reading] of f) {
    if (!text) continue
    const last = out[out.length - 1]
    if (!reading && last && !last[1]) last[0] += text
    else out.push(reading ? [text, reading] : [text])
  }
  return out
}

/**
 * Furigana for one word whose reading is known. Each kanji gets its own part
 * of the reading when the reading splits by the kanji’s readings; otherwise
 * (今日 きょう) the whole run of kanji shares it.
 */
export function wordFurigana(word: string, reading: string, readingsOf: (kanji: string) => string[]): Furigana {
  const r = toHiragana(reading)
  if (!r || !hasKanji(word)) return [[word]]
  const chars = [...word]
  // A kanji whose readings we don’t know could take any split, so only words of known kanji are split.
  const known = chars.every((c) => !KANJI_RE.test(c) || c === '々' || readingsOf(c).length > 0)
  const segs = known ? alignReading(word, r, readingsOf) : null
  if (segs) return tidy(chars.map((c, i) => (KANJI_RE.test(c) ? [c, segs[i]] : [c])))
  // Kana before and after the kanji match themselves; the middle shares what is left.
  let head = 0
  while (head < chars.length && !KANJI_RE.test(chars[head])) head++
  let tail = chars.length
  while (tail > head && !KANJI_RE.test(chars[tail - 1])) tail--
  const before = toHiragana(chars.slice(0, head).join(''))
  const after = toHiragana(chars.slice(tail).join(''))
  if (!r.startsWith(before) || !r.endsWith(after) || r.length <= before.length + after.length) return [[word]]
  return tidy([[chars.slice(0, head).join('')], [chars.slice(head, tail).join(''), r.slice(before.length, r.length - after.length)], [chars.slice(tail).join('')]])
}

export interface Token {
  surface: string
  /** In katakana or hiragana; empty when the analyser doesn’t know the word. */
  reading: string
}

/**
 * The analyser sometimes splits or reads a word the way a learner wouldn’t
 * meet it (一人 as いち・にん). Runs of up to three tokens that spell a learner
 * word take that word’s reading; a single token only when the word is two or
 * more characters, so a lone 何 keeps the analyser’s reading.
 */
export function mergeTokens(tokens: Token[], lexicon: Map<string, string>): Token[] {
  const out: Token[] = []
  for (let i = 0; i < tokens.length; ) {
    let taken = 0
    for (let n = Math.min(3, tokens.length - i); n >= 1 && !taken; n--) {
      const surface = tokens.slice(i, i + n).map((t) => t.surface).join('')
      const reading = lexicon.get(surface)
      if (reading && hasKanji(surface) && (n > 1 || [...surface].length > 1)) {
        out.push({ surface, reading })
        taken = n
      }
    }
    if (!taken) {
      out.push({ surface: tokens[i].surface, reading: toHiragana(tokens[i].reading) })
      taken = 1
    }
    i += taken
  }
  return out
}

/** Furigana for a sentence from its tokens. A token the analyser couldn’t read is left without. */
export function sentenceFurigana(tokens: Token[], lexicon: Map<string, string>, readingsOf: (kanji: string) => string[]): Furigana {
  return tidy(mergeTokens(tokens, lexicon).flatMap((t) => wordFurigana(t.surface, t.reading, readingsOf)))
}

/** The kanji in a piece of text that have no reading over them. */
export function missingFurigana(f: Furigana): string[] {
  return f.filter(([text, reading]) => !reading && hasKanji(text)).map(([text]) => text)
}

/** Reads the written form used for hand fixes: "木[き]の下[した]". */
export function parseFurigana(written: string): Furigana {
  return tidy([...written.matchAll(/([^[\]]+?)\[([^\]]+)\]|([^[\]]+?)(?=[^[\]]*\[|$)/g)].flatMap((m) => {
    if (m[1]) {
      // Kana before the kanji stay plain: "お金[かね]" → お + 金[かね].
      const chars = [...m[1]]
      let i = chars.length
      while (i > 0 && KANJI_RE.test(chars[i - 1])) i--
      return [[chars.slice(0, i).join('')], [chars.slice(i).join(''), m[2]]] as Furigana
    }
    return [[m[3]]] as Furigana
  }))
}

/** Replaces any piece whose text has a hand fix. */
export function applyFixes(f: Furigana, fixes: Map<string, Furigana>): Furigana {
  return tidy(f.flatMap((piece) => fixes.get(piece[0]) ?? [piece]))
}
