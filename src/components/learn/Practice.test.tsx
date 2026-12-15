import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { meaningQuestion, readingQuestions, wordQuestions, type Question, type ReadingQuestion } from '@/learn/questions'
import { SETTLE_MS } from './HowItWorks'
import { Practice } from './Practice'

const day = course.kanji.find((k) => k.char === '日')!
/** 日's three reading questions: ひ (日), にち (日曜日), び (日曜日). */
const questions = readingQuestions(day)
const nichi = questions.find((q) => q.highlight.sound === 'にち')!
const order = (first: ReadingQuestion) => [first, ...questions.filter((q) => q !== first)]

function setup(qs: Question[] = order(nichi)) {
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
  expect(screen.getByText("That’s a reading of 日 too. In this word it’s にち.")).toBeInTheDocument()
  expect(screen.queryByText("Here’s how it works")).not.toBeInTheDocument()
  expect(position()).toBe('1 of 3')
})

test('a wrong answer explains, then the question comes back last', async () => {
  const { user } = setup()
  await user.type(input(), 'mizu{Enter}')
  expect(screen.getByText("Here’s how it works")).toBeInTheDocument()
  expect(screen.getByText(/You typed/)).toHaveTextContent("You typed みず. It’s にち.")
  expect(screen.getByText('You’ll see it again later in this round.')).toBeInTheDocument()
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

test('after a right answer, focus moves to Next and the field keeps only its green border', async () => {
  const { user } = setup()
  await user.type(input(), 'nichi{Enter}')
  expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  expect(screen.getByText('Right')).toBeInTheDocument()
})

test('a right typed answer is marked once, inside the field, like a right choice', async () => {
  const { user } = setup()
  await user.type(input(), 'nichi{Enter}')
  expect(document.querySelectorAll('[data-check]')).toHaveLength(1)
  expect(input().parentElement!.querySelector('[data-check]')).not.toBeNull()
  expect(screen.getByRole('status').querySelector('[data-check]')).toBeNull()
  // The check says it; a screen reader hears it.
  expect(screen.getByText('Right')).toHaveClass('sr-only')
  expect(screen.getByRole('status')).toHaveTextContent('Right')
})

test('the whole word typed is right, with a note on how the part is said', async () => {
  const five = course.kanji.find((k) => k.char === '五')!
  const q = readingQuestions(five).find((x) => x.word === '五時')!
  render(<Practice questions={[q]} onFinish={() => {}} />)
  await userEvent.setup().type(input(), 'goji{Enter}')
  expect(screen.getByText('Right')).toBeInTheDocument()
  expect(screen.getByText("In 五時 it’s said ご.")).toBeInTheDocument()
})

test('a right answer fills the progress bar straight away, before Next', async () => {
  const { user } = setup()
  const bar = () => screen.getByRole('progressbar', { name: 'Practice progress' })
  expect(bar()).toHaveAttribute('aria-valuenow', '0')
  await user.type(input(), 'nichi{Enter}')
  expect(Number(bar().getAttribute('aria-valuenow'))).toBeCloseTo(100 / 3)
})

test('three right in a row says so; a miss starts the count again', async () => {
  const { user } = setup()
  await user.type(input(), 'nichi{Enter}')
  expect(screen.queryByText(/in a row/)).not.toBeInTheDocument()
  await user.type(input(), '{Enter}hi{Enter}')
  expect(screen.queryByText(/in a row/)).not.toBeInTheDocument()
  await user.type(input(), '{Enter}bi{Enter}')
  expect(screen.getByText('Right, 3 in a row')).toBeInTheDocument()
})

test('a miss resets the run', async () => {
  const { user } = setup()
  await user.type(input(), 'nichi{Enter}{Enter}hi{Enter}{Enter}mizu{Enter}')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await user.type(input(), 'nichi{Enter}')
  expect(screen.queryByText(/in a row/)).not.toBeInTheDocument()
})

test('a right choice is marked once, on the choice itself', async () => {
  const q = meaningQuestion('kanji:日', '日', 'day, sun', ['day, sun', 'water', 'fire', 'tree'], () => 0.5)
  render(<Practice questions={[q, ...questions]} onFinish={() => {}} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'day, sun' }))
  expect(screen.getByRole('status')).toHaveClass('sr-only')
  expect(screen.getByRole('status')).toHaveTextContent('Right')
  expect(document.querySelectorAll('[data-check]')).toHaveLength(1)
})

test('a missed kanji meaning shows the meaning alone, with no dot hanging in front of it', async () => {
  const q = meaningQuestion('kanji:日', '日', 'day, sun', ['day, sun', 'water', 'fire', 'tree'], () => 0.5)
  render(<Practice questions={[q, ...questions]} onFinish={() => {}} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'water' }))
  const line = screen.getAllByText('day, sun').find((e) => e.tagName === 'SPAN')!
  expect(line.textContent).toBe('day, sun')
})

/** Lets the explanation settle, as a reader would. */
const later = async () => {
  const now = performance.now()
  vi.spyOn(performance, 'now').mockReturnValue(now + SETTLE_MS)
}
afterEach(() => vi.restoreAllMocks())

test('a double Enter on a missed answer keeps the explanation on screen; a tap still continues', async () => {
  const { user } = setup()
  await user.type(input(), 'mizu{Enter}{Enter}')
  expect(screen.getByText("Here’s how it works")).toBeInTheDocument()
  await user.keyboard('{Enter>3/}')
  expect(screen.getByText("Here’s how it works")).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  expect(screen.queryByText("Here’s how it works")).not.toBeInTheDocument()
})

test('extra Enters after Continue never pick a choice on a meaning question that comes next', async () => {
  const q = meaningQuestion('kanji:水', '水', 'water', ['water', 'fire', 'tree', 'gold'], () => 0.5)
  const { user } = setup([nichi, q])
  await user.type(input(), 'mizu{Enter}')
  await later()
  await user.keyboard('{Enter}{Enter}')
  expect(screen.queryByText("Here’s how it works")).not.toBeInTheDocument()
  expect(position()).toBe('2 of 3')
  for (const b of screen.getAllByRole('button', { name: /water|fire|tree|gold/ })) expect(b).toBeEnabled()
})

test('a held-down Enter on Next never picks a choice on the meaning question after it', async () => {
  const a = meaningQuestion('kanji:水', '水', 'water', ['water', 'fire', 'tree', 'gold'], () => 0.5)
  const b = meaningQuestion('kanji:火', '火', 'fire', ['water', 'fire', 'tree', 'gold'], () => 0.5)
  render(<Practice questions={[a, b]} onFinish={() => {}} />)
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'water' }))
  await user.keyboard('{Enter>3/}')
  expect(screen.queryByText("Here’s how it works")).not.toBeInTheDocument()
  expect(position()).toBe('2 of 2')
  expect(screen.getByRole('button', { name: 'fire' })).toBeEnabled()
})

test('a screen reader hears the word and which part is highlighted', async () => {
  setup()
  expect(input()).toHaveAccessibleDescription('In 日曜日, the highlighted part is 日.')
})

test('the choices are named by the question and the prompt', () => {
  const q = meaningQuestion('kanji:水', '水', 'water', ['water', 'fire', 'tree', 'gold'], () => 0.5)
  render(<Practice questions={[q]} onFinish={() => {}} />)
  expect(screen.getByRole('list', { name: 'What does it mean? 水' })).toBeInTheDocument()
})

test('a reading question has furigana over the rest of the word only', () => {
  setup()
  const mark = document.querySelector('form mark')!
  expect(mark.querySelector('rt')).toBeNull()
  expect([...document.querySelectorAll('form rt')].map((r) => r.textContent)).toEqual(['ようび'])
})

test('a whole-word reading question has no furigana, which would give the answer away', () => {
  const white = course.words.find((w) => w.word === '白い')!
  render(<Practice questions={[wordQuestions(white, ['white; blank (e.g. paper)'], () => 0.5)[0]]} onFinish={() => {}} />)
  expect(document.querySelector('rt')).toBeNull()
})

test('a meaning question on a word shows its furigana', () => {
  const white = course.words.find((w) => w.word === '白い')!
  const q = wordQuestions(white, ['white; blank (e.g. paper)', 'water', 'fire', 'tree'], () => 0.5)[1]
  render(<Practice questions={[q]} onFinish={() => {}} />)
  expect([...document.querySelectorAll('rt')].map((r) => r.textContent)).toEqual(['しろ'])
})
