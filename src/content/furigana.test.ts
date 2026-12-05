import { applyFixes, mergeTokens, parseFurigana, wordFurigana } from './furigana'

const readings: Record<string, string[]> = { 五: ['ご', 'いつ'], 時: ['じ', 'とき'], 起: ['き', 'お'], 今: ['いま', 'こん'], 日: ['にち', 'ひ', 'び', 'か'], 曜: ['よう'] }
const readingsOf = (c: string) => readings[c] ?? []

test('each kanji gets its own reading; kana stay plain', () => {
  expect(wordFurigana('五時', 'ごじ', readingsOf)).toEqual([['五', 'ご'], ['時', 'じ']])
  expect(wordFurigana('起きます', 'おきます', readingsOf)).toEqual([['起', 'お'], ['きます']])
  expect(wordFurigana('日曜日', 'にちようび', readingsOf)).toEqual([['日', 'にち'], ['曜', 'よう'], ['日', 'び']])
})

test('a reading that does not split by kanji goes over the whole kanji run', () => {
  expect(wordFurigana('今日', 'きょう', readingsOf)).toEqual([['今日', 'きょう']])
  expect(wordFurigana('お今日は', 'おこんにちは', () => [])).toEqual([['お'], ['今日', 'こんにち'], ['は']])
})

test('words with no kanji, or no reading, have no furigana', () => {
  expect(wordFurigana('です', 'です', readingsOf)).toEqual([['です']])
  expect(wordFurigana('時', '', readingsOf)).toEqual([['時']])
})

test('tokens that together make a learner word take the word’s reading', () => {
  const lexicon = new Map([['一人', 'ひとり']])
  const tokens = [
    { surface: '一', reading: 'イチ' },
    { surface: '人', reading: 'ニン' },
    { surface: 'で', reading: 'デ' },
  ]
  expect(mergeTokens(tokens, lexicon)).toEqual([
    { surface: '一人', reading: 'ひとり' },
    { surface: 'で', reading: 'で' },
  ])
})

test('a written fix like 木[き]の下[した] reads back as furigana', () => {
  expect(parseFurigana('木[き]の下[した]')).toEqual([['木', 'き'], ['の'], ['下', 'した']])
})

test('fixes replace a piece the analyser read as one word', () => {
  const fixes = new Map([['木の下', parseFurigana('木[き]の下[した]')]])
  expect(applyFixes([['木の下', 'このした'], ['で']], fixes)).toEqual([['木', 'き'], ['の'], ['下', 'した'], ['で']])
})
