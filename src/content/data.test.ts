import { checkContent } from './check'
import { STAND_INS } from './stand-ins'
import type { Kanji, Word } from './types'
import kanjiJson from './data/kanji.json'
import wordsJson from './data/words.json'

const kanji = kanjiJson as Kanji[]
const words = wordsJson as Word[]
const byChar = new Map(kanji.map((k) => [k.char, k]))
const partChars = (c: string) => byChar.get(c)!.parts.map((p) => p.char)

test('the content has no errors', () => {
  const errors = checkContent(kanji, words).filter((p) => p.severity === 'error')
  expect(errors).toEqual([])
})

test('has every kanji and word', () => {
  expect(kanji).toHaveLength(2012)
  expect(words).toHaveLength(5531)
})

test('every N5 to N3 kanji can be taught', () => {
  const early = kanji.filter((k) => ['N5', 'N4', 'N3'].includes(k.level))
  expect(early).toHaveLength(612)
  expect(early.every((k) => k.teachable)).toBe(true)
})

test('lists real parts instead of dictionary stand-ins', () => {
  expect(partChars('休')).toContain('亻')
  expect(partChars('休')).not.toContain('化')
  expect(partChars('化')).toContain('亻')
  expect(partChars('汁')).toContain('氵')
  const standIns = kanji.flatMap((k) => k.parts.filter((p) => p.char in STAND_INS).map((p) => `${k.char}:${p.char}`))
  expect(standIns).toEqual([])
})
