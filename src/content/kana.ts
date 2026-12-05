const KATAKANA_START = 0x30a1
const KATAKANA_END = 0x30f6
const OFFSET = 0x60

/** Converts katakana to hiragana; leaves everything else as it is. */
export function toHiragana(s: string): string {
  let out = ''
  for (const ch of s) {
    const code = ch.codePointAt(0)!
    out += code >= KATAKANA_START && code <= KATAKANA_END ? String.fromCodePoint(code - OFFSET) : ch
  }
  return out
}

/** Matches one CJK ideograph (a kanji), including 々. */
export const KANJI_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3005]/u

export function kanjiIn(s: string): string[] {
  return [...new Set([...s].filter((ch) => KANJI_RE.test(ch) && ch !== '々'))]
}
