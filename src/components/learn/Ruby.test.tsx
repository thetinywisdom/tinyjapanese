import { render } from '@testing-library/react'
import { Highlighted } from './Highlighted'
import { joinRuns, Ruby } from './Ruby'

const rts = (el: Element) => [...el.querySelectorAll('rt')].map((r) => r.textContent)
const base = (el: Element) => {
  const copy = el.cloneNode(true) as Element
  copy.querySelectorAll('rt, rp').forEach((r) => r.remove())
  return copy.textContent
}

test('furigana sits over each run of kanji, and the text reads as written', () => {
  const { container } = render(<Ruby text={[['六', 'ろく'], ['時', 'じ'], ['に'], ['起', 'お'], ['きます']]} />)
  expect(rts(container)).toEqual(['ろくじ', 'お'])
  expect(base(container)).toBe('六時に起きます')
})

test('a reading question shows furigana over the rest of the word, never over the part asked', () => {
  const { container } = render(
    <Highlighted
      word="日曜日"
      highlight={{ start: 0, end: 1, sound: 'にち' }}
      furigana={[
        ['日', 'にち'],
        ['曜', 'よう'],
        ['日', 'び'],
      ]}
    />,
  )
  expect(rts(container.querySelector('mark')!)).toEqual([])
  expect(base(container.querySelector('mark')!)).toBe('日')
  expect(rts(container)).toEqual(['ようび'])
  expect(base(container)).toBe('日曜日')
})

test('a reading shared by several kanji is left off when one of them is asked', () => {
  const { container } = render(
    <Highlighted word="今日は" highlight={{ start: 0, end: 1, sound: 'きょ' }} furigana={[['今日', 'きょう'], ['は']]} />,
  )
  expect(rts(container)).toEqual([])
  expect(base(container.querySelector('mark')!)).toBe('今')
  expect(base(container)).toBe('今日は')
})

test('once the answer is shown, the asked part gets its furigana too', () => {
  const { container } = render(
    <Highlighted
      word="五時"
      highlight={{ start: 0, end: 1, sound: 'ご' }}
      furigana={[
        ['五', 'ご'],
        ['時', 'じ'],
      ]}
      revealed
    />,
  )
  expect(rts(container.querySelector('mark')!)).toEqual(['ご'])
  expect(rts(container)).toEqual(['ご', 'じ'])
})

test('a word card has furigana over its word', async () => {
  const { WordCard } = await import('./WordCard')
  const course = (await import('@/content/course')).default
  const white = course.words.find((w) => w.word === '白い')!
  const { container } = render(<WordCard word={white} />)
  expect(rts(container)).toContain('しろ')
})

test('neighbouring kanji share one run of reading; kana between them keep runs apart', () => {
  expect(joinRuns([['学', 'がく'], ['生', 'せい'], ['です']])).toEqual([['学生', 'がくせい'], ['です']])
  expect(joinRuns([['お'], ['母', 'かあ'], ['さん']])).toEqual([['お'], ['母', 'かあ'], ['さん']])
  expect(joinRuns([['見', 'み'], ['る'], ['人', 'ひと']])).toEqual([['見', 'み'], ['る'], ['人', 'ひと']])
})

test('each reading sits over its own kanji where it fits, and shares only where it would push kanji apart', async () => {
  const { groupRun } = await import('./Ruby')
  // 40px kanji, 12px readings: び and か each fit.
  expect(groupRun([['鼻', 'び'], ['科', 'か']], 40, 12)).toEqual([['鼻', 'び'], ['科', 'か']])
  // 20px kanji: がく (24px) is wider than 学, so the run shares one reading.
  expect(groupRun([['学', 'がく'], ['生', 'せい']], 20, 12)).toEqual([['学生', 'がくせい']])
  // Only the reading that doesn't fit borrows from its neighbour.
  expect(groupRun([['耳', 'み'], ['鼻', 'び'], ['科', 'か']], 20, 12)).toEqual([['耳', 'み'], ['鼻', 'び'], ['科', 'か']])
  expect(groupRun([['東', 'とう'], ['京', 'きょう'], ['都', 'と']], 32, 12)).toEqual([['東', 'とう'], ['京都', 'きょうと']])
  expect(groupRun([['日', 'ひ'], ['曜', 'よう']], 20, 12)).toEqual([['日曜', 'ひよう']])
})
