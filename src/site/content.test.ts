import { describe, expect, it } from 'vitest'
import { plain } from './furigana'
import course from '../content/data/kanji.json'
import { MISTAKES, SENTENCES, START_KANJI, WORDS } from './content'
import { tileRow } from './levelRow'

const kanji = /\p{Script=Han}/u

describe('the content of the 3 steps', () => {
  it('has 2 words, 1 text, 1 sentence and 1 start card for each of the 5 levels', () => {
    expect(WORDS.map((w) => w.length)).toEqual([2, 2, 2, 2, 2])
    expect([MISTAKES.length, SENTENCES.length, START_KANJI.length]).toEqual([5, 5, 5])
  })

  it('shows 4 kanji the app teaches at each level, and counts the rest', () => {
    const at = (level: string) => course.filter((k) => k.level === level).map((k) => k.char)
    for (const { level, kanji, more } of START_KANJI) {
      expect(new Set(kanji).size, level).toBe(4)
      expect(kanji.filter((k) => !at(level).includes(k)), level).toEqual([])
      expect(kanji.length + more, level).toBe(at(level).length)
    }
    for (const { level, kanji } of tileRow(null).tiles) expect(at(level), level).toContain(kanji)
  })

  // Visitors know these from lower levels, whatever the course data says.
  it('shows no kanji that visitors know from a lower level', () => {
    const easy = [...'口夕手耳石草王竹虫林森刀弓汽里花']
    const shown = [...START_KANJI.flatMap((s) => [...s.kanji]), ...tileRow(null).tiles.map((t) => t.kanji)]
    expect(shown.filter((k) => easy.includes(k))).toEqual([])
  })

  it('has 4 different choices for each word, one of them right', () => {
    for (const w of WORDS.flat()) {
      expect(new Set(w.choices).size).toBe(4)
      expect(w.choices.filter((c) => c === w.right)).toHaveLength(1)
      expect(w.word.map((p) => p.reading ?? p.text).join('')).toBe(w.right)
    }
  })

  it('points at the piece with the mistake, and the fix is different', () => {
    for (const m of MISTAKES) {
      expect(m.pieces[m.mistake]).toBeDefined()
      expect(plain(m.fix)).not.toBe(plain(m.pieces[m.mistake]))
    }
  })

  it('has a reading over every kanji, or right after it in "電 is でん"', () => {
    const named = (w: (typeof WORDS)[number][number]) =>
      w.why.flatMap((r, i) => (r.japanese?.length === 1 && r.japanese[0].text.length === 1 && w.why[i + 1]?.english?.startsWith(' is ') ? [] : (r.japanese ?? [])))
    const parts = [
      ...WORDS.flat().flatMap((w) => [...w.word, ...named(w)]),
      ...MISTAKES.flatMap((m) => [...m.pieces.flat(), ...m.fix, ...m.why.flatMap((r) => r.japanese ?? [])]),
      ...SENTENCES.flatMap((s) => s.phrases.flat()),
    ]
    expect(parts.filter((p) => kanji.test(p.text) && !p.reading).map((p) => p.text)).toEqual([])
  })
})
