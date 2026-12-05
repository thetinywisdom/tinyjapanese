import { screen, within } from '@testing-library/react'
import course from '@/content/course'
import { DAY, learnItem } from '@/learn/schedule'
import { kanjiId, wordId } from '@/learn/questions'
import userEvent from '@testing-library/user-event'
import kanaCourse from '@/content/kana-course'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import type { ItemProgress, StartLevel } from '@/lib/progress/types'
import { renderWithProgress, seedProgress } from '@/test/progress'
import { loadAllLevels } from '@/content/levels'
import { allLearnedText } from '@/learn/describe'
import Home from './Home'

beforeEach(() => localStorage.clear())

const startAt = (startLevel: StartLevel, items: ItemProgress[] = []) =>
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...emptyProgress(),
      settings: { theme: 'system', startLevel },
      items: Object.fromEntries(items.map((i) => [i.id, i])),
    }),
  )

test('a brand-new learner first chooses where to start', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Home />)
  const card = screen.getByRole('region', { name: 'Where would you like to start?' })
  expect(screen.queryByText('Learn new')).not.toBeInTheDocument()
  expect(within(card).getByRole('link', { name: /Not sure\? Take a short test/ })).toHaveAttribute('href', '/placement')
  await user.click(within(card).getByRole('button', { name: /From the very beginning/ }))
  expect(screen.getByText('Your next 5 hiragana')).toBeInTheDocument()
  for (const c of 'あいうえお') expect(screen.getByText(c)).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Learn new' })).getByText('0 of 208 kana learned')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel).toBe('kana')
})

test('a learner who can read kana starts with kanji', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Home />)
  await user.click(screen.getByRole('button', { name: /I can read kana/ }))
  expect(screen.getByText('Your next 5 kanji')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel).toBe('N5')
})

test('once every kana is learned, lessons move on to kanji', () => {
  startAt(
    'kana',
    kanaCourse.map((k) => learnItem(`kana:${k.char}`, Date.now())),
  )
  renderWithProgress(<Home />)
  expect(screen.getByText('Your next 5 kanji')).toBeInTheDocument()
  // Each path's card holds its own progress, as the verb and grammar cards do.
  expect(within(screen.getByRole('region', { name: 'Learn new' })).getByText('0 of 79 N5 kanji learned')).toBeInTheDocument()
})

test('a kanji learner who skipped kana can still go back to it', async () => {
  const user = userEvent.setup()
  startAt('N5')
  renderWithProgress(<Home />)
  await user.click(screen.getByRole('button', { name: 'Learn kana first' }))
  expect(screen.getByText('Your next 5 hiragana')).toBeInTheDocument()
})

test('a new learner sees the next 5 kanji and nothing to review', () => {
  startAt('N5')
  renderWithProgress(<Home />)
  expect(screen.getByText('Learn new')).toBeInTheDocument()
  expect(screen.getByText('Your next 5 kanji')).toBeInTheDocument()
  for (const c of '一二三四五') expect(screen.getByText(c)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
  expect(screen.getByText('Nothing to review right now')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Start a round' })).not.toBeInTheDocument()
  expect(screen.getByText('0 of 79 N5 kanji learned')).toBeInTheDocument()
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

test('with everything learned there is no lesson to start', async () => {
  await loadAllLevels()
  const now = Date.now()
  seedProgress([...course.kanji.map((k) => learnItem(kanjiId(k.char), now)), ...course.words.map((w) => learnItem(wordId(w.id), now))])
  renderWithProgress(<Home />)
  expect(await screen.findByText(allLearnedText)).toBeInTheDocument()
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

test('ready kana are named on the review card', () => {
  startAt('kana', [learnItem('kana:あ', Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByText('Some kana are ready to review')).toBeInTheDocument()
})

test('a learner who reads kana has a second path: verb forms, one form a lesson', async () => {
  startAt('N5', [learnItem('form:masu', Date.now())])
  renderWithProgress(<Home />)
  const card = await screen.findByRole('region', { name: 'Verb forms' })
  expect(within(card).getByText(/Next: the polite negative/)).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '1 of 16 verb forms learned' })).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: 'Learn this form' })).toHaveAttribute('href', '/verbs')
})

test('verb forms wait until kana can be read', () => {
  startAt('kana')
  renderWithProgress(<Home />)
  expect(screen.queryByRole('region', { name: 'Verb forms' })).not.toBeInTheDocument()
})

test('ready verb forms are named on the review card', async () => {
  startAt('N5', [{ ...learnItem('form:masu', Date.now() - 40 * DAY), dueAt: 0 }])
  renderWithProgress(<Home />)
  expect(await screen.findByText('Some verb forms are ready to review')).toBeInTheDocument()
})

test('a learner who reads kana also has grammar: the next three patterns, and how far through N5', async () => {
  startAt('N5', [learnItem('grammar:n5-desu', Date.now())])
  renderWithProgress(<Home />)
  const card = await screen.findByRole('region', { name: 'Grammar' })
  expect(within(card).getByText('〜ではありません, 〜でした, 〜だ')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '1 of 94 N5 grammar patterns learned' })).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: 'Learn 3 patterns' })).toHaveAttribute('href', '/grammar')
})
