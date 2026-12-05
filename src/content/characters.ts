import type { Example, Kanji, Word } from './types'


/**
 * Every distinct non-ASCII character in the Japanese text of the content,
 * sorted by code point. The Japanese font is trimmed to these (plus a fixed
 * set of kana and punctuation), so a page never needs a character the font
 * file lacks. English meanings are set in Nunito and are not included.
 */
export function contentCharacters(kanji: Kanji[], words: Word[], examples: Record<string, Example[]>): string {
  const set = new Set<string>()
  const addText = (s: string) => {
    for (const ch of s) if (ch.codePointAt(0)! > 0x7f) set.add(ch)
  }
  for (const k of kanji) {
    addText(k.char)
    for (const p of k.parts) addText(p.char)
    for (const r of k.readings) {
      addText(r.kana)
      if (r.example) addText(r.example.word + r.example.reading)
    }
  }
  for (const w of words) addText(w.word + w.reading)
  for (const list of Object.values(examples)) for (const e of list) addText(e.ja)
  return [...set].sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!).join('')
}
