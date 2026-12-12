import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Kana } from './Kana'
import { laidOut, pieces, placeAll, plain } from './kana'

describe('Kana', () => {
  it('gives each kanji its own reading', () => {
    expect(pieces('外[がい]部[ぶ]送[そう]信[しん]について')).toEqual([['外', 'がい'], ['部', 'ぶ'], ['送', 'そう'], ['信', 'しん'], ['について']])
  })

  it('lets a number before 日 share one reading', () => {
    expect(pieces('2日[ふつか]後[ご]、')).toEqual([['2日', 'ふつか'], ['後', 'ご'], ['、']])
  })

  it('reads only the kanji before a reading, not the kana or Latin letters', () => {
    expect(pieces('お使[つか]いの')).toEqual([['お'], ['使', 'つか'], ['いの']])
    expect(pieces('Komichiの運[うん]営[えい]者[しゃ]')).toEqual([['Komichiの'], ['運', 'うん'], ['営', 'えい'], ['者', 'しゃ']])
  })

  it('shares a reading across its kanji only where it’s wider than them', () => {
    expect(laidOut('情[じょう]報[ほう]を')).toEqual([['情報', 'じょうほう'], ['を']])
    expect(laidOut('外[がい]部[ぶ]送[そう]信[しん]')).toEqual([['外部送信', 'がいぶそうしん']])
    expect(laidOut('一[いち]番[ばん]下[した]に')).toEqual([['一番下', 'いちばんした'], ['に']])
    expect(laidOut('日[ひ]に')).toEqual([['日', 'ひ'], ['に']])
  })

  it('lets a reading reach over kana and the empty half of punctuation, never over kanji, digits or Latin', () => {
    const reach = (text: string) =>
      placeAll(text)
        .filter((p) => p.reading)
        .map((p) => [p.text, p.start, p.end])
    // の sits alone between two readings, so each may take only 0.4em of it; 、 after a reading is never covered.
    expect(reach('動[どう]詞[し]の|形[かたち]、')).toEqual([
      ['動詞', 0, 0.4],
      ['形', 0.4, 0],
    ])
    // The empty half of 、 before a reading, and of （ after one.
    expect(reach('かな、|漢[かん]字[じ]（')).toEqual([['漢字', 0.5, 0.5]])
    // A whole reading character over kana; nothing over Latin letters.
    expect(reach('Komichiの|運[うん]営[えい]者[しゃ]です')).toEqual([['運営者', 0.6, 0.6]])
    expect(reach('Cloudflare|上[じょう]X')).toEqual([['上', 0, 0]])
  })

  it('keeps the readings out of the page text', () => {
    const html = renderToStaticMarkup(<Kana>{'外[がい]部[ぶ]送[そう]信[しん]|について'}</Kana>)
    expect(html.replace(/<[^>]+>/g, '')).toBe('外部送信について')
    expect(html).toContain('data-r="がいぶそうしん"')
    expect(html).toContain('<wbr/>')
    expect(plain('外[がい]部[ぶ]|について')).toBe('外部について')
  })
})
