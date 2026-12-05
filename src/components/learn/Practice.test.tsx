import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { readingQuestions, type ReadingQuestion } from '@/learn/questions'
import { Practice } from './Practice'

const day = course.kanji.find((k) => k.char === '日')!
/** 日's three reading questions: ひ (日), にち (日曜日), び (日曜日). */
const questions = readingQuestions(day)
const nichi = questions.find((q) => q.highlight.sound === 'にち')!
const order = (first: ReadingQuestion) => [first, ...questions.filter((q) => q !== first)]

function setup(qs = order(nichi)) {
  const onFinish = vi.fn()
  render(<Practice questions={qs} onFinish={onFinish} />)
  return { onFinish, user: userEvent.setup() }
}
const input = () => screen.getByRole('textbox', { name: 'Type the reading of the highlighted part' })
const position = () => screen.getByText(/^\d+ of \d+$/).textContent

test('romaji turns into kana as you type', async () => {
  const { user } = setup()
  await user.type(input(), 'ni')
  expect(input()).toHaveValue('に')
})

test('another reading of the kanji is a note, not a miss', async () => {
  const { user } = setup()
  await user.type(input(), 'hi{Enter}')
  expect(screen.getByText("That's a reading of 日 too. In this word it's にち.")).toBeInTheDocument()
  expect(screen.queryByText("Here's how it works")).not.toBeInTheDocument()
  expect(position()).toBe('1 of 3')
})

test('a wrong answer explains, then the question comes back last', async () => {
  const { user } = setup()
  await user.type(input(), 'mizu{Enter}')
  expect(screen.getByText("Here's how it works")).toBeInTheDocument()
  expect(screen.getByText(/You typed/)).toHaveTextContent("You typed みず. It's にち.")
  expect(screen.getByText('This one comes back later in this practice.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  expect(position()).toBe('2 of 4')
})

test('pressing Enter twice on a right answer moves on exactly one question', async () => {
  const { user } = setup()
  await user.type(input(), 'nichi{Enter}{Enter}')
  expect(position()).toBe('2 of 3')
  expect(input()).toHaveValue('')
  await user.keyboard('{Enter}')
  expect(position()).toBe('2 of 3')
})

test('an item missed once is reported as not right first time', async () => {
  const { user, onFinish } = setup()
  await user.type(input(), 'mizu{Enter}')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  for (const q of [...questions.filter((x) => x !== nichi), nichi]) {
    await user.type(input(), `${q === nichi ? 'nichi' : q.accepted[0] === 'ひ' ? 'hi' : 'bi'}{Enter}{Enter}`)
  }
  expect(onFinish).toHaveBeenCalledWith({ 'kanji:日': false })
})
