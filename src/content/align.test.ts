import { alignReading, candidateReadings } from './align'
import kanjiData from './data/kanji.json'
import type { Kanji } from './types'

const byChar = new Map((kanjiData as Kanji[]).map((k) => [k.char, k]))
const readingsOf = (c: string) => {
  const k = byChar.get(c)
  return k ? candidateReadings(k) : []
}

test.each([
  ['日曜日', 'にちようび', ['にち', 'よう', 'び']],
  ['出発', 'しゅっぱつ', ['しゅっ', 'ぱつ']],
  ['休む', 'やすむ', ['やす', 'む']],
  ['一つ', 'ひとつ', ['ひと', 'つ']],
  ['三人', 'さんにん', ['さん', 'にん']],
  ['日', 'ひ', ['ひ']],
])('aligns %s (%s)', (word, reading, segments) => {
  expect(alignReading(word, reading, readingsOf)).toEqual(segments)
})

test('returns null when the reading cannot belong to the word', () => {
  expect(alignReading('休む', 'たべる', readingsOf)).toBeNull()
})

test('kun readings offer their stems, so okurigana can stay outside the kanji', () => {
  expect(candidateReadings(byChar.get('休')!)).toEqual(expect.arrayContaining(['やすむ', 'やす', 'きゅう']))
})

test('a loose kanji may take a sound its readings lack, so the others still align', () => {
  expect(alignReading('日本人', 'にほんじん', readingsOf)).toBeNull()
  expect(alignReading('日本人', 'にほんじん', readingsOf, (c) => c !== '人')?.[2]).toBe('じん')
})
