import course from './course'
import examplesData from './data/examples.json'

const k = (c: string) => course.kanji.find((x) => x.char === c)!
const hl = (c: string, kana: string) => {
  const kj = k(c)
  return kj.highlights[kj.readings.findIndex((r) => r.kana === kana)]
}

test('teaches the 80 N5 kanji once each, numbers first', () => {
  expect(course.kanji).toHaveLength(80)
  expect(course.kanji.every((x) => x.level === 'N5')).toBe(true)
  expect(new Set(course.kanji.map((x) => x.char)).size).toBe(80)
  expect(
    course.kanji
      .slice(0, 13)
      .map((x) => x.char)
      .join(''),
  ).toBe('一二三四五六七八九十百千万')
})

test('every reading has an example word with a meaning and a highlight', () => {
  for (const kj of course.kanji) {
    expect(kj.highlights).toHaveLength(kj.readings.length)
    kj.readings.forEach((r, i) => {
      expect(r.example?.meaning, `${kj.char} ${r.kana}`).toBeTruthy()
      expect(kj.highlights[i], `${kj.char} ${r.kana}`).not.toBeNull()
    })
  }
})

test('highlights the part of the word each reading covers, as it is said there', () => {
  expect(hl('日', 'にち')).toEqual({ start: 0, end: 1, sound: 'にち' })
  expect(hl('日', 'び')).toEqual({ start: 2, end: 3, sound: 'び' })
  expect(hl('休', 'やすむ')).toEqual({ start: 0, end: 2, sound: 'やすむ' })
  expect(hl('出', 'しゅつ')?.sound).toBe('しゅっ')
})

test('113 N5 words: 39 taught on their own, 74 learned with a kanji', () => {
  expect(course.words).toHaveLength(39)
  expect(Object.keys(course.covered)).toHaveLength(74)
  const ids = new Set([...course.words.map((w) => w.id), ...Object.keys(course.covered)])
  expect(ids.size).toBe(113)
  const chars = new Set(course.kanji.map((x) => x.char))
  for (const w of course.words) {
    expect(w.kanji.length).toBeGreaterThan(0)
    expect(w.kanji.every((c) => chars.has(c))).toBe(true)
  }
  expect(Object.values(course.covered).every((c) => chars.has(c))).toBe(true)
})

test('a lone kanji word and a teach-card example word are covered by their kanji', () => {
  const idOf = (word: string) => Object.keys(course.covered).find((id) => course.covered[id] && id === wordId(word))
  expect(course.covered[idOf('上')!]).toBe('上')
  expect(course.covered[idOf('休む')!]).toBe('休')
})

test('carries the example sentences for each kanji', () => {
  expect(course.examples['日']).toMatchObject((examplesData as Record<string, unknown>)['日'] as object)
  // Each sentence also carries furigana that spells it out exactly.
  for (const ex of course.examples['日']) expect(ex.furigana!.map(([t]) => t).join('')).toBe(ex.ja)
  expect(course.examples['日'][0].furigana).toContainEqual(['今日', 'きょう'])
})

import wordsData from './data/words.json'
function wordId(word: string): string {
  return (wordsData as { id: string; word: string; level: string }[]).find((w) => w.word === word && w.level === 'N5')!.id
}

test('a lone kanji word counts as learned with its kanji only when the card teaches that reading', () => {
  // 話 alone is はなし, which the 話 card doesn’t teach (it teaches はなす and わ), so it is a word of its own.
  expect(course.words.some((w) => w.word === '話' && w.reading === 'はなし')).toBe(true)
  for (const [id, char] of Object.entries(course.covered)) {
    const w = (wordsData as { id: string; word: string; reading: string }[]).find((x) => `word:${x.id}` === id || x.id === id)
    if (!w || w.word !== char) continue
    const k = course.kanji.find((x) => x.char === char)!
    expect(
      k.readings.map((r) => r.kana),
      `${w.word} ${w.reading}`,
    ).toContain(w.reading)
  }
})
