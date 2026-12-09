import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toRomaji } from 'wanakana'
import { FORMS, lessonPractice } from '@/learn/verbs'
import { seeded } from '@/learn/random'
import { learnItem } from '@/learn/schedule'
import { renderWithProgress, seedProgress, storedItems } from '@/test/progress'
import Verbs from './Verbs'

beforeEach(() => localStorage.clear())

test('a verb form lesson teaches the form for each kind of verb before asking it, then saves it', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Verbs seed={3} />, '/verbs')
  expect(screen.getByRole('heading', { level: 1, name: 'Learn the polite form' })).toBeInTheDocument()
  // The first lesson starts with the three kinds of verbs.
  expect(screen.getByRole('heading', { level: 2, name: 'Three kinds of verbs' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 2, name: 'ru-verbs' })).toBeInTheDocument()
  expect(screen.getByText('Drop る, then add ます.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 2, name: 'u-verbs' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 2, name: /^する and 来/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Practice it' }))
  // A pause before practice, with the way back to the lesson.
  expect(screen.getByRole('heading', { level: 1, name: 'Time to practice' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Read the steps again' }))
  expect(screen.getByRole('heading', { level: 2, name: /^する and 来/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Practice it' }))
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
  for (const q of lessonPractice(FORMS[0], seeded(3))) {
    expect(screen.getByText(`Type its ${q.formName}`)).toBeInTheDocument()
    await user.type(screen.getByRole('textbox'), toRomaji(q.answer.kana) + '{Enter}')
    await user.click(screen.getByRole('button', { name: 'Next' }))
  }
  expect(await screen.findByRole('heading', { level: 1, name: 'You learned the polite form' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Verb forms: 1 of 16' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Learn the polite negative' })).toBeInTheDocument()
  expect(Object.keys(storedItems())).toEqual(['form:masu', 'exception:suru', 'exception:kuru'])
})

test('the next lesson is the first form not learned yet, without the three kinds again', () => {
  seedProgress([learnItem('form:masu', 1)])
  renderWithProgress(<Verbs seed={1} />, '/verbs')
  expect(screen.getByRole('heading', { level: 1, name: 'Learn the polite negative' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Three kinds of verbs' })).not.toBeInTheDocument()
})

test('the te-form card for u-verbs shows each ending by last sound, and 行く', async () => {
  seedProgress(['masu', 'masen', 'mashita', 'masendeshita', 'nai'].map((f) => learnItem(`form:${f}`, 1)))
  renderWithProgress(<Verbs seed={1} />, '/verbs')
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  const table = screen.getByRole('table', { name: 'u-verb endings' })
  expect(within(table).getAllByRole('row')).toHaveLength(6)
  expect(within(table).getByRole('cell', { name: 'んで' })).toBeInTheDocument()
  // 行く carries its reading, so its text is split across ruby pieces.
  expect(screen.getByText((_, el) => el?.tagName === 'P' && /is the one exception/.test(el.textContent ?? ''))).toBeInTheDocument()
})

test('with every form learned, it says so', () => {
  seedProgress(FORMS.map((f) => learnItem(`form:${f.key}`, 1)))
  renderWithProgress(<Verbs />, '/verbs')
  expect(screen.getByRole('heading', { level: 1, name: "You’ve learned every verb form" })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/')
})
