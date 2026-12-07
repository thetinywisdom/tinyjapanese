import course from '@/content/course'
import { judgeReading, toAnswerKana } from './answers'
import { readingQuestions, wordQuestions } from './questions'
import { seeded } from './random'
import type { ReadingQuestion } from './questions'

const q = (char: string, kana: string): ReadingQuestion => {
  const k = course.kanji.find((x) => x.char === char)!
  return readingQuestions(k)[k.readings.findIndex((r) => r.kana === kana)]
}
const nichi = q('日', 'にち')

test.each(['nichi', 'Nichi', 'NICHI', ' nichi ', 'にち', 'ニチ'])('"%s" is the same answer as にち', (typed) => {
  expect(judgeReading(typed, nichi).kind).toBe('right')
})

test('toAnswerKana turns romaji, capitals and katakana into hiragana', () => {
  expect(toAnswerKana(' NIchi ')).toBe('にち')
  expect(toAnswerKana('ニチ')).toBe('にち')
})

test('another reading of the same kanji is not wrong', () => {
  expect(judgeReading('hi', nichi)).toEqual({ kind: 'other-reading', expected: 'にち' })
})

test('a near miss is close, a different reading is wrong', () => {
  expect(judgeReading('nicchi', nichi)).toEqual({ kind: 'close', expected: 'にち' })
  expect(judgeReading('getsu', nichi)).toEqual({ kind: 'wrong', expected: 'にち' })
  expect(judgeReading('', nichi).kind).toBe('wrong')
})

test('the sound in the word and the stored reading are both right', () => {
  const shutsu = q('出', 'しゅつ')
  expect(judgeReading('shuxtu', shutsu).kind).toBe('right')
  expect(judgeReading('shutsu', shutsu).kind).toBe('right')
  expect(judgeReading('shu', shutsu).kind).toBe('close')
  expect(judgeReading('shuxtu', shutsu)).toEqual({ kind: 'right', sound: 'しゅっ' })
})

test('a kanji on its own accepts any of its readings that stand on their own', () => {
  expect(judgeReading('juu', q('十', 'とお')).kind).toBe('right')
})

test('a kanji on its own does not accept a reading that needs kana after it, nor a voiced form', () => {
  // 上 alone is うえ or じょう, never あがる (that’s 上がる).
  expect(judgeReading('agaru', q('上', 'うえ')).kind).toBe('other-reading')
  expect(judgeReading('jou', q('上', 'うえ')).kind).toBe('right')
  // 日 alone is ひ or にち; び is only how ひ is said inside a word.
  expect(judgeReading('bi', q('日', 'ひ')).kind).toBe('other-reading')
  expect(judgeReading('nichi', q('日', 'ひ')).kind).toBe('right')
})

test('a trailing n becomes ん', () => {
  expect(judgeReading('nin', q('人', 'にん')).kind).toBe('right')
})

test('a word question takes the whole reading', () => {
  const w = course.words.find((x) => x.word === '今日')!
  const [reading] = wordQuestions(w, ['day', 'person', 'tree', 'rest', 'mountain'], seeded(1))
  expect(reading.type).toBe('word-reading')
  if (reading.type !== 'word-reading') return
  expect(judgeReading(w.reading, reading).kind).toBe('right')
})

test('the whole word typed for its highlighted part counts as right', () => {
  const five = course.kanji.find((k) => k.char === '五')!
  const q = readingQuestions(five).find((x) => x.word === '五時')!
  expect(judgeReading('goji', q)).toEqual({ kind: 'right', sound: 'ご' })
  expect(judgeReading('ごじ', q)).toEqual({ kind: 'right', sound: 'ご' })
})

test('full-width letters, spaces and a trailing full stop from a phone keyboard still read right', () => {
  expect(toAnswerKana('ｎｉｃｈｉ')).toBe('にち')
  expect(toAnswerKana('ni chi')).toBe('にち')
  expect(toAnswerKana('nichi.')).toBe('にち')
  expect(toAnswerKana('にち。')).toBe('にち')
  expect(toAnswerKana('ＮＩＣＨＩ ')).toBe('にち')
})

test('"Close!" is only for a missed or extra long vowel or small っ', () => {
  expect(judgeReading('jo', q('上', 'じょう')).kind).toBe('close')
  expect(judgeReading('joou', q('上', 'じょう')).kind).toBe('close')
  // One kana off in any other way is just wrong: に for にち, ご for ごじ.
  expect(judgeReading('ni', nichi).kind).toBe('wrong')
  expect(judgeReading('michi', nichi).kind).toBe('wrong')
})
