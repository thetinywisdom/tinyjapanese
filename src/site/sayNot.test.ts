import { describe, expect, it } from 'vitest'
import { MISTAKES } from './content'
import { parseJapanese } from './furigana'
import { bare, sayNot, type Phrase } from './sayNot'

/** A line as text: an underlined run in [ ], a phrase ends at /. Readings left out. */
const show = (line: Phrase[]) => line.map((phrase) => phrase.map((p) => (p.changed ? `[${p.text}]` : p.text)).join('')).join('/')

describe('bare', () => {
  it('takes a 、 or 。 off the end', () => {
    expect(bare(parseJapanese('飲[の]んだたびに、'))).toEqual(parseJapanese('飲[の]んだたびに'))
    expect(bare(parseJapanese('おもしろいでした。'))).toEqual(parseJapanese('おもしろいでした'))
  })

  it('takes away a part that is only the mark', () => {
    expect(bare([{ text: '中止', reading: 'ちゅうし' }, { text: '。' }])).toEqual([{ text: '中止', reading: 'ちゅうし' }])
  })

  it('leaves a 、 inside alone', () => {
    expect(bare(parseJapanese('きのう、友[とも]達[だち]と'))).toEqual(parseJapanese('きのう、友[とも]達[だち]と'))
  })
})

describe('sayNot', () => {
  it('underlines only what changed, in all 5 sentences', () => {
    const lines = MISTAKES.map((q) => {
      const { say, not } = sayNot(q)
      return [show(say), show(not)]
    })
    expect(lines).toEqual([
      ['おもしろ[かったです]', 'おもしろ[いでした]'],
      ['多いと/思います', '多い[だ]と/思います'],
      ['飲[む]たびに', '飲[んだ]たびに'],
      ['中止[せ]ざるを/得なかった', '中止[し]ざるを/得なかった'],
      ['言[う]までもない', '言[った]までもない'],
    ])
  })

  it('keeps a kanji with its reading whole', () => {
    const { say } = sayNot(MISTAKES[3])
    expect(say[0][0]).toEqual({ text: '中止', reading: 'ちゅうし', changed: false })
  })

  it('underlines a kanji whose reading changed', () => {
    const { say, not } = sayNot({ fix: parseJapanese('行[い]く'), pieces: [parseJapanese('行[ゆ]く')], mistake: 0 })
    expect(say[0][0]).toEqual({ text: '行', reading: 'い', changed: true })
    expect(not[0][0]).toEqual({ text: '行', reading: 'ゆ', changed: true })
  })

  it('breaks a line only after a particle that ends a run of kana', () => {
    // で in でした and です is not at the end of its kana, so the line doesn't break there.
    const { say, not } = sayNot(MISTAKES[0])
    expect(say).toHaveLength(1)
    expect(not).toHaveLength(1)
  })
})
