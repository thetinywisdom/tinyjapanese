import { describe, expect, it } from 'vitest'
import { parseJapanese, parseReason, plain } from './furigana'

describe('parseJapanese', () => {
  it('puts the reading over its kanji', () => {
    expect(parseJapanese('来[き]ません。')).toEqual([{ text: '来', reading: 'き' }, { text: 'ません。' }])
  })

  it('makes kanji in a row one word under one reading', () => {
    expect(parseJapanese('電[でん]車[しゃ]が')).toEqual([{ text: '電車', reading: 'でんしゃ' }, { text: 'が' }])
  })

  it('keeps kana between kanji as its own part', () => {
    expect(parseJapanese('思[おも]い出[だ]します')).toEqual([
      { text: '思', reading: 'おも' },
      { text: 'い' },
      { text: '出', reading: 'だ' },
      { text: 'します' },
    ])
  })

  it('gives the plain text back without readings', () => {
    expect(plain(parseJapanese('電[でん]車[しゃ]が'))).toBe('電車が')
  })
})

describe('parseReason', () => {
  it('splits a reason into English and Japanese', () => {
    expect(parseReason('Before 思[おも]います, use だ.')).toEqual([
      { english: 'Before ' },
      { japanese: [{ text: '思', reading: 'おも' }, { text: 'います' }] },
      { english: ', use ' },
      { japanese: [{ text: 'だ' }] },
      { english: '.' },
    ])
  })

  it('puts a reading written in brackets over its word', () => {
    expect(parseReason('as in 台所 (だいどころ).')).toEqual([
      { english: 'as in ' },
      { japanese: [{ text: '台所', reading: 'だいどころ' }] },
      { english: '.' },
    ])
  })
})
