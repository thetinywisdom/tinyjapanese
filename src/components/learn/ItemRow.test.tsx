import { entranceDelay } from './ItemRow'

test('tiles come in one after another, the gaps shortening as they go', () => {
  const delays = [0, 1, 2, 3, 4].map(entranceDelay)
  expect(delays).toEqual([0, 60, 109, 150, 183])
})

test('a word whose reading is wider than it widens its tile, so a row ends in +N instead of wrapping', async () => {
  const { fitRow, tileWidth } = await import('./ItemRow')
  const { rubyWidth } = await import('./Ruby')
  type Item = Parameters<typeof tileWidth>[0]
  const word = { kind: 'word', id: 'word:1', word: { word: '十分', furigana: [['十分', 'じゅうぶん']] } } as unknown as Item
  const kanji = (char: string) => ({ kind: 'kanji', id: `kanji:${char}`, kanji: { char } }) as unknown as Item
  // じゅうぶん is 5 readings of 12px: wider than 十分's 2 characters of 20px.
  expect(rubyWidth([['十分', 'じゅうぶん']], 20, 12)).toBe(60)
  expect(tileWidth(word, true)).toBe(86)
  const row = [word, kanji('間'), kanji('力'), kanji('口'), kanji('夕')]
  // The Learn new row is 326px wide on a 390px phone: 3 tiles and a +2 stack, as at 375. At 350px all 5 fit.
  expect(fitRow(row, 326)).toBe(3)
  expect(fitRow(row, 350)).toBe(5)
})
