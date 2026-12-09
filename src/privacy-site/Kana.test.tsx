import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Kana } from './Kana'
import { laidOut, overhang, pieces, plain } from './kana'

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

  it('lets a wide reading reach over the kana beside it, at most half a reading character', () => {
    expect(overhang(['情報', 'じょうほう'])).toBe(0.3)
    expect(overhang(['使', 'つか'])).toBe(0.1)
    expect(overhang(['日', 'ひ'])).toBe(0)
    const html = renderToStaticMarkup(<Kana>{'情[じょう]報[ほう]を'}</Kana>)
    expect(html).toContain('margin-inline-end:-0.3em')
    expect(html).not.toContain('margin-inline-start')
  })

  it('keeps the readings out of the page text', () => {
    const html = renderToStaticMarkup(<Kana>{'外[がい]部[ぶ]送[そう]信[しん]|について'}</Kana>)
    expect(html.replace(/<[^>]+>/g, '')).toBe('外部送信について')
    expect(html).toContain('data-r="がいぶそうしん"')
    expect(html).toContain('<wbr/>')
    expect(plain('外[がい]部[ぶ]|について')).toBe('外部について')
  })
})
