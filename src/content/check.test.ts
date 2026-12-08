import { checkContent, soundVariants } from './check'
import type { Kanji, Word } from './types'

function kanji(over: Partial<Kanji> & Pick<Kanji, 'char'>): Kanji {
  return { level: 'N5', meaning: 'm', readings: [], parts: [], grade: 1, teachable: true, ...over }
}

describe('soundVariants', () => {
  test('includes the small-tsu form of いち', () => {
    expect(soundVariants('いち')).toContain('いっ')
  })
  test('includes the voiced and half-voiced forms of ほん', () => {
    expect(soundVariants('ほん')).toEqual(expect.arrayContaining(['ほん', 'ぼん', 'ぽん']))
  })
})

describe('checkContent', () => {
  test('accepts a sound change in the example word', () => {
    const one = kanji({ char: '一', readings: [{ kind: 'on', kana: 'いち', example: { word: '一緒', reading: 'いっしょ', meaning: 'x' } }] })
    expect(checkContent([one], [])).toEqual([])
  })

  test('flags a reading that does not appear in its example', () => {
    const day = kanji({ char: '日', readings: [{ kind: 'on', kana: 'にち', example: { word: '日本', reading: 'にほん', meaning: 'x' } }] })
    const problems = checkContent([day], [])
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatchObject({ severity: 'error', code: 'example-reading-mismatch', item: '日' })
  })

  test('accepts the same example with the matching reading', () => {
    const day = kanji({ char: '日', readings: [{ kind: 'on', kana: 'に', example: { word: '日本', reading: 'にほん', meaning: 'x' } }] })
    expect(checkContent([day], [])).toEqual([])
  })

  test('flags an example word without the kanji', () => {
    const day = kanji({ char: '日', readings: [{ kind: 'on', kana: 'に', example: { word: '本', reading: 'にほん', meaning: 'x' } }] })
    expect(checkContent([day], []).map((p) => p.code)).toContain('example-missing-kanji')
  })

  test('flags duplicate kanji', () => {
    expect(checkContent([kanji({ char: '一' }), kanji({ char: '一' })], []).map((p) => p.code)).toContain('duplicate-kanji')
  })

  test('flags duplicate words', () => {
    const w: Word = { id: '1', word: '一', reading: 'いち', meaning: 'one', level: 'N5', kanji: ['一'] }
    expect(checkContent([kanji({ char: '一' })], [w, w]).map((p) => p.code)).toContain('duplicate-word')
  })

  test('flags a bad level', () => {
    const bad = kanji({ char: '一', level: 'N6' as Kanji['level'] })
    expect(checkContent([bad], []).map((p) => p.code)).toContain('bad-level')
  })

  test('flags an N5 kanji that is not teachable', () => {
    const one = kanji({ char: '一', teachable: false, readings: [{ kind: 'on', kana: 'いち', example: null }] })
    expect(checkContent([one], []).map((p) => p.code)).toContain('not-teachable')
  })

  test('flags an N1 kanji with no example word, since every level is taught', () => {
    const rare = kanji({ char: '鬱', level: 'N1', teachable: false, readings: [{ kind: 'on', kana: 'うつ', example: null }] })
    expect(checkContent([rare], []).map((p) => p.code)).toContain('not-teachable')
  })

  test('accepts a kun verb taught through its stem in a compound', () => {
    const repeat = kanji({
      char: '繰', level: 'N1',
      readings: [{ kind: 'kun', kana: 'くる', example: { word: '繰り返す', reading: 'くりかえす', meaning: 'to repeat' } }],
    })
    expect(checkContent([repeat], []).map((p) => p.code)).not.toContain('example-reading-mismatch')
  })

  test('flags a stand-in part', () => {
    const flower = kanji({ char: '花', parts: [{ char: '化', name: 'person' }] })
    expect(checkContent([flower], []).map((p) => p.code)).toContain('stand-in-part')
  })

  test('warns once about a word with an unknown kanji', () => {
    const w: Word = { id: '1', word: '一鬱', reading: 'いちうつ', meaning: 'x', level: 'N5', kanji: ['一', '鬱'] }
    const problems = checkContent([kanji({ char: '一' })], [w])
    expect(problems).toEqual([expect.objectContaining({ severity: 'warning', code: 'unknown-kanji-in-word', item: '1' })])
  })
})

test('flags an N5 example word with no meaning', () => {
  const day = kanji({ char: '日', readings: [{ kind: 'kun', kana: 'ひ', example: { word: '日', reading: 'ひ', meaning: null } }] })
  expect(checkContent([day], [])).toEqual([expect.objectContaining({ severity: 'error', code: 'missing-example-meaning', item: '日' })])
})
