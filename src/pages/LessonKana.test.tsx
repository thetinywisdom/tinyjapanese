import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import kanaCourse from '@/content/kana-course'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import { lessonQuestions, nextLesson } from '@/learn/lesson'
import { seeded } from '@/learn/random'
import { renderWithProgress, storedItems } from '@/test/progress'
import Lesson from './Lesson'

const fromKana = () => ({ ...emptyProgress(), settings: { ...emptyProgress().settings, theme: 'system' as const, startLevel: 'kana' as const } })
beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fromKana()))
})

test('a kana lesson teaches each kana with its sound and a word, then practices them', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('Card 1 of 5: あ, a')).toBeInTheDocument()
  expect(screen.getByLabelText('Sounds like')).toHaveTextContent('a')
  expect(screen.getByText('“candy”')).toBeInTheDocument()
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Practice these 5' }))
  expect(screen.getByText(/Type each sound and pick each kana/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
  for (const q of lessonQuestions(nextLesson(course, fromKana()), course, seeded(1))) {
    if (q.type === 'kana-pick') {
      expect(screen.getByText(`Which one is ${q.romaji}?`)).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: q.answer }))
    } else if (q.type === 'kana-sound') {
      expect(screen.getByLabelText('Type its sound in romaji')).toBeInTheDocument()
      await user.type(screen.getByRole('textbox'), q.romaji + '{Enter}')
    } else throw new Error(`unexpected ${q.type}`)
    await user.click(screen.getByRole('button', { name: 'Next' }))
  }
  expect(screen.getByText('You learned 5 hiragana')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '5 of 208 kana learned' })).toBeInTheDocument()
  expect(Object.keys(storedItems()).sort()).toEqual(['kana:あ', 'kana:い', 'kana:う', 'kana:え', 'kana:お'])
})

test('a katakana card shows the hiragana with the same sound', () => {
  const learned = Object.fromEntries(
    nextLessonChars().map((c) => [
      `kana:${c}`,
      { id: `kana:${c}`, learnedAt: 0, dueAt: 0, intervalDays: 1, streak: 0, lapses: 0, lastReviewedAt: null },
    ]),
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...fromKana(), items: learned }))
  renderWithProgress(<Lesson seed={1} />, '/learn')
  expect(screen.getByText('Card 1 of 5: ア, a')).toBeInTheDocument()
  expect(screen.getByText(/Same sound as/)).toHaveTextContent('Same sound as あ')
})

test('a missed kana shows its sound', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Lesson seed={3} />, '/learn')
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Practice these 5' }))
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
  const first = lessonQuestions(nextLesson(course, fromKana()), course, seeded(3))[0]
  if (first.type === 'kana-sound') await user.type(screen.getByRole('textbox'), 'zzz{Enter}')
  else if (first.type === 'kana-pick')
    await user.click(screen.getAllByRole('button').find((b) => b.textContent !== first.answer && /^[ぁ-ゖ]+$/.test(b.textContent!))!)
  const kana = first.type === 'kana-sound' ? first.kana : first.type === 'kana-pick' ? first.answer : ''
  const romaji = first.type === 'kana-sound' || first.type === 'kana-pick' ? first.romaji : ''
  expect(screen.getByRole('heading', { name: "Here's how it works" })).toBeInTheDocument()
  expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === `${kana} sounds like ${romaji}`)).toBeInTheDocument()
})

function nextLessonChars() {
  return kanaCourse.filter((k) => k.script === 'hiragana').map((k) => k.char)
}
