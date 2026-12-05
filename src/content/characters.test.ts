import { contentCharacters } from './characters'
import type { Kanji, Word } from './types'

test('lists every distinct character in the content, sorted', () => {
  const kanji: Kanji[] = [
    { char: '日', level: 'N5', meaning: 'day', readings: [{ kind: 'on', kana: 'にち', example: { word: '毎日', reading: 'まいにち', meaning: null } }], parts: [{ char: '日', name: 'sun' }], grade: 1, teachable: true },
  ]
  const words: Word[] = [{ id: '1', word: '本', reading: 'ほん', meaning: 'book', level: 'N5', kanji: ['本'] }]
  const chars = contentCharacters(kanji, words, { 日: [{ ja: '晴れ。', en: 'Sunny.' }] })
  for (const ch of '日毎まいにち本ほん晴れ。') expect(chars).toContain(ch)
  expect(chars).not.toContain('S') // English text is Latin, set in Nunito
  expect([...chars]).toEqual([...new Set(chars)].sort())
})
