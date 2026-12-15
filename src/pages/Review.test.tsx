import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { kanjiId } from '@/learn/questions'
import { DAY, learnItem } from '@/learn/schedule'
import { answer } from '@/test/answer'
import { renderWithProgress, seedProgress, storedItems } from '@/test/progress'
import Review from './Review'

beforeEach(() => localStorage.clear())

const learned = (n: number) => course.kanji.slice(0, n).map((k) => learnItem(kanjiId(k.char), Date.now() - 2 * DAY))
const roundOver = () => screen.queryByText('Round done') !== null

test('rounds of up to 10, then another round for the rest', async () => {
  const user = userEvent.setup()
  seedProgress(learned(12))
  renderWithProgress(<Review />, '/review')
  while (!roundOver()) await answer(user)
  const items = Object.values(storedItems())
  expect(items.filter((i) => i.intervalDays === 3)).toHaveLength(10)
  expect(items.filter((i) => i.intervalDays === 1)).toHaveLength(2)
  await user.click(screen.getByRole('button', { name: 'Another round' }))
  while (!roundOver()) await answer(user)
  expect(Object.values(storedItems()).every((i) => i.intervalDays === 3)).toBe(true)
  expect(screen.queryByRole('button', { name: 'Another round' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Done' })).toHaveAttribute('href', '/')
})

test('a missed item comes back sooner and counts a lapse', async () => {
  const user = userEvent.setup()
  seedProgress(learned(1))
  renderWithProgress(<Review />, '/review')
  await answer(user, false)
  while (!roundOver()) await answer(user)
  expect(storedItems()['kanji:一']).toMatchObject({ lapses: 1, streak: 0, intervalDays: 1 })
})

test('each item is saved as soon as its questions are done', async () => {
  const user = userEvent.setup()
  seedProgress(learned(3))
  renderWithProgress(<Review />, '/review')
  while (!Object.values(storedItems()).some((i) => i.intervalDays === 3)) await answer(user)
  expect(roundOver()).toBe(false)
})

test('a direct link with nothing ready says so and points to learning', () => {
  seedProgress(course.kanji.slice(0, 3).map((k) => learnItem(kanjiId(k.char), Date.now())))
  renderWithProgress(<Review />, '/review')
  expect(screen.getByText("You’ve reviewed everything for now.")).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
  expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/')
  expect(screen.getByRole('button', { name: 'Practice anyway' })).toBeInTheDocument()
})

test('an item that becomes well known turns solid with a flourish, and the round says so', async () => {
  const user = userEvent.setup()
  const now = Date.now()
  seedProgress([{ ...learnItem(kanjiId('一'), now - 100 * DAY), streak: 3, intervalDays: 16, lastReviewedAt: now - 40 * DAY }])
  renderWithProgress(<Review />, '/review')
  while (!roundOver()) await answer(user)
  expect(screen.getByRole('img', { name: '一, mastered' })).toHaveAttribute('data-effect', 'master')
  expect(screen.getByText(/Now mastered/)).toHaveTextContent('Now mastered: 一')
  // The line arrives as the tile pops (300ms after its 300ms start), not before the tile has changed.
  expect(screen.getByText(/Now mastered/)).toHaveClass('animate-rise')
  expect(screen.getByText(/Now mastered/).getAttribute('style')).toContain('animation-delay: 600ms')
})

test('an item still learning shows its tile, filled a step more, with no flourish', async () => {
  const user = userEvent.setup()
  seedProgress(learned(1))
  renderWithProgress(<Review />, '/review')
  while (!roundOver()) await answer(user)
  const tile = screen.getByRole('img', { name: '一, learning' })
  expect(tile).not.toHaveAttribute('data-effect')
  expect(tile.querySelector('[data-fill]')).toHaveStyle({ height: '40%' })
  expect(screen.queryByText(/Now mastered/)).not.toBeInTheDocument()
})
