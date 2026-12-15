/** A run of kanji with its reading, or kana and punctuation without one. */
export type Part = { text: string; reading?: string }
/** A piece of a reason: English, or Japanese that stays on one line. */
export type ReasonPart = { english: string; japanese?: undefined } | { japanese: Part[]; english?: undefined }

const KANJI = '\\p{Script=Han}+'
const MARKED = new RegExp(`(${KANJI})\\[([^\\]]+)\\]|((?:(?!${KANJI}\\[)[\\s\\S])+)`, 'gu')
const JAPANESE = /([ぁ-ゖァ-ヺー、。\p{Script=Han}]+)/u

/** Reads 電[でん]車[しゃ]が. Kanji in a row become one word under one reading, so a reading never pulls a word apart. */
export function parseJapanese(source: string): Part[] {
  const parts: Part[] = []
  for (const [, text, reading, kana] of source.matchAll(MARKED)) {
    const last = parts.at(-1)
    if (!text) parts.push({ text: kana })
    else if (last?.reading) parts[parts.length - 1] = { text: last.text + text, reading: last.reading + reading }
    else parts.push({ text, reading })
  }
  return parts
}

/** The text without its readings. */
export const plain = (parts: Part[]) => parts.map((p) => p.text).join('')

/** Reads a reason in English with Japanese in it. A reading in brackets, 台所 (だいどころ), goes over its word. */
export function parseReason(source: string): ReasonPart[] {
  const marked = source.replace(new RegExp(`(${KANJI}) \\(([ぁ-ゖ]+)\\)`, 'gu'), '$1[$2]')
  const out: ReasonPart[] = []
  const add = (part: Part) => {
    const last = out.at(-1)
    if (last?.japanese) last.japanese.push(part)
    else out.push({ japanese: [part] })
  }
  for (const part of parseJapanese(marked)) {
    if (part.reading) {
      add(part)
      continue
    }
    for (const piece of part.text.split(JAPANESE).filter(Boolean)) {
      if (JAPANESE.test(piece)) add({ text: piece })
      else out.push({ english: piece })
    }
  }
  return out
}
