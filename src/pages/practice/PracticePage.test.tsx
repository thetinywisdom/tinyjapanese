import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { loadGrammar } from '@/content/grammar'
import { grammarId } from '@/learn/grammar'
import kanaCourse from '@/content/kana-course'
import { kanjiId } from '@/learn/questions'
import { learnItem } from '@/learn/schedule'
import { answer } from '@/test/answer'
import { renderWithProgress, seedProgress, storedItems } from '@/test/progress'
import PracticePage, { makePracticeRound, PRACTICE_ROUND, readChoice } from './PracticePage'

beforeEach(() => localStorage.clear())

const kanji = (n: number, ago = 0) => course.kanji.slice(0, n).map((k) => learnItem(kanjiId(k.char), Date.now() - ago))
const kana = (n: number) => kanaCourse.slice(0, n).map((k) => learnItem(`kana:${k.char}`, Date.now()))
const roundOver = () => screen.queryByText('Round done') !== null

test('a round practices up to 10 learned tiles, even ones not ready for review', () => {
  const p = seedProgress(kanji(14))
  const round = makePracticeRound(p, { areas: [], asks: [] }, 1)!
  expect(round.items).toHaveLength(PRACTICE_ROUND)
  expect(round.items.every((i) => i.id in p.items)).toBe(true)
})

test('a choice keeps to its areas, section and kinds of question', () => {
  const p = seedProgress([...kanji(3), ...kana(3)])
  expect(makePracticeRound(p, { areas: ['kana'], asks: [] }, 1)!.items.every((i) => i.kind === 'kana')).toBe(true)
  const meanings = makePracticeRound(p, { areas: [], asks: ['meaning'] }, 1)!
  expect(meanings.questions.every((q) => q.type === 'meaning')).toBe(true)
  expect(meanings.items.every((i) => i.kind === 'kanji')).toBe(true)
  expect(makePracticeRound(p, { section: 'hiragana', areas: [], asks: [] }, 1)!.items.every((i) => i.kind === 'kana')).toBe(true)
  expect(readChoice(new URLSearchParams('area=kana,n5&ask=reading,nope'))).toEqual({ section: undefined, areas: ['kana', 'n5'], asks: ['reading'] })
})

test('practice counts as review, and Done goes back to the Progress page it came from', async () => {
  const user = userEvent.setup()
  seedProgress(kanji(2))
  renderWithProgress(<PracticePage />, '/practice?section=n5-kanji')
  while (!roundOver()) await answer(user)
  expect(Object.values(storedItems()).every((i) => i.intervalDays === 3 && i.reviews === 1)).toBe(true)
  expect(screen.getByRole('link', { name: 'Done' })).toHaveAttribute('href', '/progress/n5-kanji')
  await user.click(screen.getByRole('button', { name: 'Another round' }))
  expect(roundOver()).toBe(false)
})

test('with nothing learned there is nothing to practice, and a lesson to start', () => {
  seedProgress([])
  renderWithProgress(<PracticePage />, '/practice')
  expect(screen.getByText('Nothing to practice yet')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
})

test('every picked area gets a turn, even when one has far more tiles', async () => {
  const grammar = await loadGrammar()
  const p = seedProgress([...kanji(40), learnItem('form:masu', Date.now()), learnItem(grammarId(grammar[0].id), Date.now())])
  const round = makePracticeRound(p, { areas: ['N5', 'verbs', 'grammar'], asks: [] }, 1)!
  expect(new Set(round.items.map((i) => i.kind))).toEqual(new Set(['kanji', 'form', 'grammar']))
  expect(round.items).toHaveLength(PRACTICE_ROUND)
})
