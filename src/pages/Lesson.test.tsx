import { joinRuns } from '@/components/learn/Ruby'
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
  await user.click(screen.getByRole('button', { name: 'Practice these 5' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Time to practice' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
}

test('a whole lesson: teach, practice, then the learner chooses', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('Step 1 of 5: 一, one')).toBeInTheDocument()
  await throughCards(user)
  for (const q of lessonQuestions(nextLesson(course, emptyProgress()), course, seeded(1))) {
    if (q.type === 'meaning') await user.click(screen.getByRole('button', { name: q.answer }))
    else if (q.type !== 'kana-pick' && q.type !== 'grammar-blank') await user.type(screen.getByRole('textbox'), toRomaji(q.accepted[0]) + '{Enter}')
    await user.click(screen.getByRole('button', { name: 'Next' }))
  }
  expect(screen.getByText('You learned 5 kanji')).toBeInTheDocument()
  // The N5 bar grows from where it was before this lesson (0) to 5.
  const fill = screen
    .getByRole('progressbar', { name: 'N5 kanji: 5 of 80' })
    .querySelector('[data-slot="progress-indicator"]') as HTMLElement
  expect(fill.style.getPropertyValue('--bar-from')).toBe('translateX(-100%)')
  expect(screen.getByRole('button', { name: 'Learn 5 more' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Done' })).toHaveAttribute('href', '/')
  // The kanji just learned can be practiced by hand.
  expect(screen.getByRole('link', { name: 'Practice writing them' })).toHaveAttribute(
    'href',
    `/write?c=${encodeURIComponent('一二三四五')}`,
  )
  const items = Object.values(storedItems())
  expect(items).toHaveLength(5)
  expect(items.every((i) => i.intervalDays === 1)).toBe(true)
})

test('practice can step back to look at the lesson again, then carry on where it was', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={1} />, '/learn')
  await throughCards(user)
  const [q] = lessonQuestions(nextLesson(course, emptyProgress()), course, seeded(1))
  if (q.type === 'meaning') await user.click(screen.getByRole('button', { name: q.answer }))
  else if (q.type !== 'kana-pick' && q.type !== 'grammar-blank') await user.type(screen.getByRole('textbox'), toRomaji(q.accepted[0]) + '{Enter}')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText(/^2 of \d+$/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Leave and go to Today' }))
  await user.click(await screen.findByRole('button', { name: 'Look at them again' }))
  expect(screen.getByText('Step 5 of 5: 五, five')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Practice these 5' }))
  await user.click(screen.getByRole('button', { name: 'Back to practice' }))
  expect(screen.getByText(/^2 of \d+$/)).toBeInTheDocument()
})

test('leaving halfway keeps nothing, and the same lesson is offered again', async () => {
  const user = userEvent.setup()
  const first = renderWithProgress(<Lesson seed={1} />, '/learn')
  await throughCards(user)
  first.unmount()
  expect(Object.keys(storedItems())).toHaveLength(0)
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('Step 1 of 5: 一, one')).toBeInTheDocument()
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

test('a new kanji unlocks on its card the first time only; Previous goes back without replaying it', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  const prev = () => screen.getByRole('button', { name: 'Previous step' })
  const top = () => container.querySelector('[data-top]') as HTMLElement
  expect(prev()).toBeDisabled()
  expect(top().querySelector('[data-effect="unlock"]')).not.toBeNull()
  expect(within(top()).getByText('Learning · 1 of 5')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  // The tossed copy of the card doesn’t unlock all over again.
  expect(container.querySelector('[data-leaving] [data-effect]')).toBeNull()
  await user.click(prev())
  expect(screen.getByText('1 of 5')).toBeInTheDocument()
  expect(top().querySelector('[data-effect]')).toBeNull()
})

test('going back brings the card back on top, and the current one sinks under it', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(container.querySelector('[data-leaving]')).toBeNull())
  await user.click(screen.getByRole('button', { name: 'Previous step' }))
  const sinking = container.querySelector('[data-leaving="back"]') as HTMLElement
  const top = container.querySelector('[data-top]') as HTMLElement
  expect(sinking).toHaveClass('animate-deck-sink')
  expect(top).toHaveClass('animate-deck-return')
  // It comes back along the arc it was tossed on, pivoting from its bottom edge like the toss.
  expect(top).toHaveClass('origin-bottom')
  expect(sinking.compareDocumentPosition(top) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('a kanji card explains what kun and on mean, in a sheet opened from the info button next to Readings', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  const top = container.querySelector('[data-top]') as HTMLElement
  expect(within(top).getByText('Readings')).toBeInTheDocument()
  const info = within(top).getByRole('button', { name: 'What are kun and on?' })
  expect(screen.queryByText(/the native Japanese reading/)).toBeNull()
  await user.click(info)
  const sheet = screen.getByRole('dialog', { name: 'What are kun and on?' })
  expect(within(sheet).getByText(/the native Japanese reading/)).toBeVisible()
  expect(within(sheet).getByText(/came from Chinese/)).toBeVisible()
  await user.click(within(sheet).getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(info).toHaveFocus()
})

test('Next tells a screen reader which card is now on top', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={1} />, '/learn')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  const second = nextLesson(course, emptyProgress())[1]
  const [text, meaning] =
    second.kind === 'kanji'
      ? [second.kanji.char, second.kanji.meaning]
      : second.kind === 'word'
        ? [second.word.word, second.word.meaning]
        : ['', '']
  expect(screen.getByText(`Step 2 of 5: ${text}, ${meaning}`).closest('[role="status"]')).not.toBeNull()
})

test('a teach card has furigana over its example sentence and example words', () => {
  const { container } = renderWithProgress(<Lesson seed={1} />, '/learn')
  const top = container.querySelector('[data-top]') as HTMLElement
  const first = nextLesson(course, emptyProgress())[0]
  if (first.kind !== 'kanji') throw new Error('the first lesson starts with a kanji')
  const sentence = course.examples[first.kanji.char][0]
  const sentenceRt = joinRuns(sentence.furigana!).flatMap(([, r]) => (r ? [r] : []))
  expect([...top.querySelectorAll('[data-sentence] rt')].map((r) => r.textContent)).toEqual(sentenceRt)
  const exampleRt = first.kanji.readings.flatMap((r) => joinRuns(r.example?.furigana ?? [])).flatMap(([, r]) => (r ? [r] : []))
  expect([...top.querySelectorAll('dl rt')].map((r) => r.textContent)).toEqual(exampleRt)
})

test('each teach card has a way to report a mistake, naming what was being studied', () => {
  renderWithProgress(<Lesson seed={1} />, '/learn')
  const link = screen.getByRole('link', { name: /Report a mistake/ })
  const url = new URL(link.getAttribute('href')!)
  expect(url.origin + url.pathname).toBe('https://docs.google.com/forms/d/e/1FAIpQLSeDBEysQRC6NNv2zkm7tCuAxR1vw4Id3r8ahH8FM5JgfQrBng/viewform')
  expect(url.searchParams.get('entry.1059863939')).toBe('一 (kanji:一): ')
})
