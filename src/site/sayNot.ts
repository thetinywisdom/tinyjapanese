import type { Part } from './furigana'
import type { Mistake } from './content'

/** A part of "Say" or "Not": changed is underlined. */
export type Marked = Part & { changed: boolean }
/** Letters that stay on one line together. */
export type Phrase = Marked[]

/** A piece without the 、 or 。 at its end: a piece shown on its own doesn't end in a comma. */
export function bare(parts: Part[]): Part[] {
  const last = parts.at(-1)
  if (!last || last.reading || !/[、。]$/.test(last.text)) return parts
  const text = last.text.slice(0, -1)
  return text ? [...parts.slice(0, -1), { text }] : parts.slice(0, -1)
}

/** Kanji with its reading stays one letter; kana goes letter by letter. */
const letters = (parts: Part[]): Part[] => parts.flatMap((p) => (p.reading ? [p] : [...p.text].map((text) => ({ text }))))
const same = (a: Part, b: Part) => a.text === b.text && a.reading === b.reading
const isKanji = (p: Part | undefined) => !!p?.reading

/**
 * Underlines what differs between two forms, as the grammar pages do: what both start and end with stays plain.
 * The line is split into phrases after を, が, に, は, で or と at the end of a run of kana, and after 、.
 */
function marked(line: Part[], other: Part[]): Phrase[] {
  const a = letters(line)
  const b = letters(other)
  let start = 0
  while (start < a.length && start < b.length && same(a[start], b[start])) start++
  let end = 0
  while (end < a.length - start && end < b.length - start && same(a[a.length - 1 - end], b[b.length - 1 - end])) end++

  const phrases: Phrase[] = [[]]
  a.forEach((letter, i) => {
    const changed = i >= start && i < a.length - end
    const phrase = phrases[phrases.length - 1]
    const last = phrase.at(-1)
    // Kana next to kana with the same underline joins it.
    if (last && !last.reading && !letter.reading && last.changed === changed) last.text += letter.text
    else phrase.push({ ...letter, changed })
    const endsPhrase = letter.text === '、' || (/^[をがにはでと]$/.test(letter.text) && isKanji(a[i + 1]))
    if (endsPhrase && i < a.length - 1) phrases.push([])
  })
  return phrases
}

/** "Say" (the right form) over "Not" (the mistake), with no 、 or 。 at the end. */
export function sayNot(q: Pick<Mistake, 'fix' | 'pieces' | 'mistake'>) {
  const right = bare(q.fix)
  const wrong = bare(q.pieces[q.mistake])
  return { say: marked(right, wrong), not: marked(wrong, right) }
}
