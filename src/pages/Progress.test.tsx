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
  const p = seedProgress([...course.kanji.slice(0, 22).map((k) => learnItem(kanjiId(k.char), now)), known, learnItem(wordId(course.words[0].id), now)])
  const c = counts(course, p)
  renderWithProgress(<ProgressPage />, '/progress')
  expect(screen.getByText('23 of 79 N5 kanji learned')).toBeInTheDocument()
  expect(screen.getByText(`${c.wordsKnown} of 95 words you can read`)).toBeInTheDocument()
  const grid = screen.getByRole('list', { name: 'N5 kanji' })
  expect(within(grid).getAllByRole('img')).toHaveLength(79)
  expect(within(grid).getByRole('img', { name: '日, well known' })).toBeInTheDocument()
  expect(within(grid).getByRole('img', { name: '一, learning' })).toBeInTheDocument()
  expect(within(grid).getByRole('img', { name: `${course.kanji[78].char}, not started` })).toBeInTheDocument()
  const legend = screen.getByRole('list', { name: 'What the tiles mean' })
  for (const s of ['Not started', 'Learning', 'Well known']) expect(within(legend).getByText(s)).toBeInTheDocument()
})
