import { screen, within } from '@testing-library/react'
import course from '@/content/course'
import { counts } from '@/learn/counts'
import { kanjiId, wordId } from '@/learn/questions'
import { DAY, learnItem } from '@/learn/schedule'
import { renderWithProgress, seedProgress } from '@/test/progress'
import ProgressPage from './Progress'

beforeEach(() => localStorage.clear())

test('learned out of total, and every kanji with its state', () => {
  const now = Date.now()
  const known = { ...learnItem(kanjiId('日'), now - 40 * DAY), intervalDays: 35, streak: 4 }
  const halfway = { ...learnItem(kanjiId('二'), now - 10 * DAY), intervalDays: 7, streak: 2 }
  const p = seedProgress([
    ...course.kanji.slice(0, 22).map((k) => learnItem(kanjiId(k.char), now)),
    halfway,
    known,
    learnItem(wordId(course.words[0].id), now),
  ])
  const c = counts(course, p)
  renderWithProgress(<ProgressPage />, '/progress')
  expect(screen.getByText('23 of 79 N5 kanji learned')).toBeInTheDocument()
  expect(screen.getByText(`${c.wordsKnown} of 95 N5 words you can read`)).toBeInTheDocument()
  const grid = screen.getByRole('list', { name: 'N5 kanji' })
  expect(within(grid).getAllByRole('img')).toHaveLength(79)
  expect(within(grid).getByRole('img', { name: '日, well known' })).toBeInTheDocument()
  expect(within(grid).getByRole('img', { name: '一, learning' })).toBeInTheDocument()
  expect(within(grid).getByRole('img', { name: `${course.kanji[78].char}, not started` })).toBeInTheDocument()
  // A tile fills a fifth more at each step; a well-known one is solid green.
  const fill = (name: string) => within(grid).getByRole('img', { name }).querySelector('[data-fill]')
  expect(fill('一, learning')).toHaveStyle({ height: '20%' })
  expect(fill('二, learning')).toHaveStyle({ height: '60%' })
  expect(within(grid).getByRole('img', { name: '日, well known' })).toHaveClass('bg-correct')
  const legend = screen.getByRole('list', { name: 'What the tiles mean' })
  for (const s of ['Not started', 'Learning', 'Well known']) expect(within(legend).getByText(s)).toBeInTheDocument()
})

test('a kana learner sees hiragana and katakana before the kanji', () => {
  const now = Date.now()
  localStorage.setItem(
    'tj.progress',
    JSON.stringify({
      version: 1,
      settings: { theme: 'system', startLevel: 'kana' },
      updatedAt: 0,
      items: { 'kana:あ': learnItem('kana:あ', now) },
    }),
  )
  renderWithProgress(<ProgressPage />, '/progress')
  expect(screen.getByText('1 of 208 kana learned')).toBeInTheDocument()
  const hira = screen.getByRole('list', { name: 'Hiragana' })
  expect(within(hira).getAllByRole('img')).toHaveLength(104)
  expect(within(hira).getByRole('img', { name: 'あ, learning' })).toBeInTheDocument()
  expect(within(screen.getByRole('list', { name: 'Katakana' })).getAllByRole('img')).toHaveLength(104)
  const lists = screen.getAllByRole('list').map((l) => l.getAttribute('aria-label'))
  expect(lists.indexOf('Hiragana')).toBeLessThan(lists.indexOf('N5 kanji'))
})

test('a learner who started with kanji sees no kana grids', () => {
  seedProgress([learnItem(kanjiId('一'), Date.now())])
  renderWithProgress(<ProgressPage />, '/progress')
  expect(screen.queryByRole('list', { name: 'Hiragana' })).not.toBeInTheDocument()
})

test('verb forms have their own tiles, after the kanji levels', async () => {
  seedProgress([learnItem('form:masu', Date.now())])
  renderWithProgress(<ProgressPage />, '/progress')
  const forms = await screen.findByRole('list', { name: 'Verb forms' })
  expect(within(forms).getAllByRole('img')).toHaveLength(16)
  expect(within(forms).getByRole('img', { name: 'polite form, ます, learning' })).toBeInTheDocument()
  expect(within(forms).getByRole('img', { name: 'te-form, て, not started' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '1 of 16 verb forms learned' })).toBeInTheDocument()
})

test('grammar shows how far through each level, after verb forms', async () => {
  seedProgress([learnItem('grammar:n5-desu', Date.now())])
  renderWithProgress(<ProgressPage />, '/progress')
  const section = await screen.findByRole('region', { name: 'Grammar' })
  expect(within(section).getByRole('progressbar', { name: '1 of 94 N5 grammar patterns learned' })).toBeInTheDocument()
  expect(within(section).getByRole('progressbar', { name: '0 of 121 N4 grammar patterns learned' })).toBeInTheDocument()
})
