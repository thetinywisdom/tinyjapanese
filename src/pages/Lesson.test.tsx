import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toRomaji } from 'wanakana'
import course from '@/content/course'
import { emptyProgress } from '@/lib/progress/store'
import { lessonQuestions, nextLesson } from '@/learn/lesson'
import { seeded } from '@/learn/random'
import { renderWithProgress, storedItems } from '@/test/progress'
import Lesson from './Lesson'

beforeEach(() => localStorage.clear())

async function throughCards(user: ReturnType<typeof userEvent.setup>) {
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Practise these 5' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Time to practise' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
}

test('a whole lesson: teach, practise, then the learner chooses', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('一')).toBeInTheDocument()
  await throughCards(user)
  for (const q of lessonQuestions(nextLesson(course, emptyProgress()), course, seeded(1))) {
    if (q.type === 'meaning') await user.click(screen.getByRole('button', { name: q.answer }))
    else await user.type(screen.getByRole('textbox'), toRomaji(q.accepted[0]) + '{Enter}')
    await user.click(screen.getByRole('button', { name: 'Next' }))
  }
  expect(screen.getByText('You learned 5 kanji')).toBeInTheDocument()
  // The N5 bar grows from where it was before this lesson (0) to 5.
  const fill = screen.getByRole('progressbar', { name: '5 of 79 N5 kanji learned' }).querySelector('[data-slot="progress-indicator"]') as HTMLElement
  expect(fill.style.getPropertyValue('--bar-from')).toBe('translateX(-100%)')
  expect(screen.getByRole('button', { name: 'Learn 5 more' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Done for today' })).toHaveAttribute('href', '/')
  const items = Object.values(storedItems())
  expect(items).toHaveLength(5)
  expect(items.every((i) => i.intervalDays === 1)).toBe(true)
})

test('leaving halfway keeps nothing, and the same lesson is offered again', async () => {
  const user = userEvent.setup()
  const first = renderWithProgress(<Lesson seed={1} />, '/learn')
  await throughCards(user)
  first.unmount()
  expect(Object.keys(storedItems())).toHaveLength(0)
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('一')).toBeInTheDocument()
  expect(screen.getByText('1 of 5')).toBeInTheDocument()
})

test('teach cards as a deck: the next ones peek out underneath, and Next tosses the top card away', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  const peeking = () => container.querySelectorAll('[data-peek]').length
  expect(peeking()).toBe(2)
  await user.click(screen.getByRole('button', { name: 'Next' }))
  // The old card leaves on top of the new one, hidden from screen readers and out of reach.
  const leaving = container.querySelector('[data-leaving]') as HTMLElement
  expect(leaving).toHaveAttribute('aria-hidden', 'true')
  expect(leaving).toHaveAttribute('inert')
  expect(within(leaving).getAllByText('一').length).toBeGreaterThan(0)
  await waitFor(() => expect(container.querySelector('[data-leaving]')).toBeNull())
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Next' }))
  // The last card: nothing left underneath.
  expect(peeking()).toBe(0)
})

test('the tossed card is out of the layout, so nothing below it moves after the toss', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(container.querySelector('[data-leaving]')).toHaveClass('absolute')
})

test('two quick Nexts toss both cards; the first is not cut short', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(container.querySelectorAll('[data-leaving]')).toHaveLength(2)
  await waitFor(() => expect(container.querySelector('[data-leaving]')).toBeNull())
})

test('the cards underneath move up one place on Next, rather than being swapped', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  const back = container.querySelector('[data-peek="2"]')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(back).toBeInTheDocument()
  expect(back).toHaveAttribute('data-peek', '1')
})
