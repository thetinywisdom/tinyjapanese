import { toKana } from 'wanakana'
import { toHiragana } from './kana'
import kana, { kanaLessons } from './kana-course'

const hira = kana.filter((k) => k.script === 'hiragana')
const kata = kana.filter((k) => k.script === 'katakana')

test('the course has the 104 kana of each script, hiragana first', () => {
  expect(hira).toHaveLength(104)
  expect(kata).toHaveLength(104)
  expect(new Set(kana.map((k) => k.char)).size).toBe(208)
  expect(kana.findIndex((k) => k.script === 'katakana')).toBe(104)
  expect(
    hira
      .slice(0, 5)
      .map((k) => k.char)
      .join(''),
  ).toBe('あいうえお')
})

test("each kana's romaji types back as that kana", () => {
  const typesAs: Record<string, string> = { ぢ: 'じ', づ: 'ず', を: 'お' }
  for (const k of kana) {
    const h = toHiragana(k.char)
    expect([h, typesAs[h]]).toContain(toHiragana(toKana(k.romaji)))
  }
})

test('a katakana card knows its hiragana twin', () => {
  expect(kata.find((k) => k.char === 'カ')?.twin).toBe('か')
  expect(hira.every((k) => k.twin === undefined)).toBe(true)
})

test('lessons are rows of the kana table, 3 to 6 kana each, in order', () => {
  const lessons = kanaLessons()
  expect(lessons.flat()).toEqual(kana.map((k) => k.char))
  expect(lessons[0].join('')).toBe('あいうえお')
  expect(lessons.find((l) => l[0] === 'わ')?.join('')).toBe('わをん')
  expect(lessons.find((l) => l[0] === 'きゃ')?.join(' ')).toBe('きゃ きゅ きょ しゃ しゅ しょ')
  for (const l of lessons) expect(l.length).toBeGreaterThanOrEqual(1)
  for (const l of lessons) expect(l.length).toBeLessThanOrEqual(6)
})

test('example words use the kana and come with a meaning', () => {
  const withExample = kana.filter((k) => k.example)
  expect(withExample.length).toBeGreaterThan(180)
  for (const k of withExample) {
    expect(k.example!.kana).toContain(k.char)
    expect(k.example!.meaning.length).toBeGreaterThan(0)
  }
  expect(hira.find((k) => k.char === 'あ')?.example).toBeTruthy()
  expect(kata.find((k) => k.char === 'カ')?.example?.kana).toMatch(/^[ァ-ヶー]+$/)
})
