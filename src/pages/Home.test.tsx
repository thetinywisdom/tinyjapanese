import { screen, within } from '@testing-library/react'
import course from '@/content/course'
import { DAY, learnItem } from '@/learn/schedule'
import { kanjiId, wordId } from '@/learn/questions'
import { renderWithProgress, seedProgress } from '@/test/progress'
import Home from './Home'

beforeEach(() => localStorage.clear())

test('a new learner sees the next 5 kanji and nothing to review', () => {
  renderWithProgress(<Home />)
  expect(screen.getByText('Learn new')).toBeInTheDocument()
  expect(screen.getByText('Your next 5 kanji')).toBeInTheDocument()
  for (const c of '一二三四五') expect(screen.getByText(c)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
  expect(screen.getByText('Nothing to review right now')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Start a round' })).not.toBeInTheDocument()
  expect(screen.getByText('0 of 79 N5 kanji learned')).toBeInTheDocument()
  expect(screen.getByText("Can't read kana yet? Kana lessons are coming next.")).toBeInTheDocument()
})

test('ready reviews are offered without a number', () => {
  seedProgress([learnItem(kanjiId('一'), Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  const card = screen.getByRole('region', { name: 'Review' })
  expect(within(card).getByText('Some kanji are ready to review')).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: 'Start a round' })).toHaveAttribute('href', '/review')
  expect(card.textContent).not.toMatch(/\d/)
  expect(screen.getByText('1 of 79 N5 kanji learned')).toBeInTheDocument()
})

test('with everything learned there is no lesson to start', () => {
  const now = Date.now()
  seedProgress([...course.kanji.map((k) => learnItem(kanjiId(k.char), now)), ...course.words.map((w) => learnItem(wordId(w.id), now))])
  renderWithProgress(<Home />)
  expect(screen.getByText("You've learned every N5 kanji and word. N4 is coming.")).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Start lesson' })).not.toBeInTheDocument()
})

test('the review card says what is ready: kanji, words, or both', () => {
  const word = course.words[0]
  seedProgress([learnItem(wordId(word.id), Date.now() - 2 * DAY)])
  const first = renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByText('Some words are ready to review')).toBeInTheDocument()
  first.unmount()
  seedProgress([learnItem(wordId(word.id), Date.now() - 2 * DAY), learnItem(kanjiId('一'), Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByText('Some kanji and words are ready to review')).toBeInTheDocument()
})
