import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { DAY, learnItem } from '@/learn/schedule'
import { kanjiId, wordId } from '@/learn/questions'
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

test('once every kana is learned, lessons move on to kanji', () => {
  startAt(
    'kana',
    kanaCourse.map((k) => learnItem(`kana:${k.char}`, Date.now())),
  )
  renderWithProgress(<Home />)
  expect(screen.getByRole('list', { name: 'Your next 5 kanji' })).toBeInTheDocument()
  // Each path’s card holds its own progress, as the verb and grammar cards do.
  expect(within(screen.getByRole('region', { name: 'Learn new' })).getByRole('progressbar', { name: 'N5 kanji: 0 of 80' })).toBeInTheDocument()
})

test('Home never offers "Learn kana first": a learner who started past kana chose to (Settings can still change that)', () => {
  startAt('N5')
  renderWithProgress(<Home />)
  expect(screen.queryByRole('button', { name: 'Learn kana first' })).not.toBeInTheDocument()
})

test('a new learner sees the next 5 kanji and nothing to review', () => {
  startAt('N5')
  renderWithProgress(<Home />)
  expect(screen.getByText('Learn new')).toBeInTheDocument()
  const next = screen.getByRole('list', { name: 'Your next 5 kanji' })
  for (const c of '一二三四五') expect(within(next).getByText(c)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
  expect(within(screen.getByRole('region', { name: 'Review' })).getByText("You’ve reviewed everything for now.")).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Start review' })).not.toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'N5 kanji: 0 of 80' })).toBeInTheDocument()
})

test('ready reviews are offered without a number', () => {
  seedProgress([learnItem(kanjiId('一'), Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  const card = screen.getByRole('region', { name: 'Review' })
  // The ready items show as tiles at their own level; no count.
  expect(within(within(card).getByRole('list', { name: 'Kanji to review' })).getByText('一')).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: 'Start review' })).toHaveAttribute('href', '/review')
  expect(card.textContent).not.toMatch(/\d/)
  expect(screen.getByRole('progressbar', { name: 'N5 kanji: 1 of 80' })).toBeInTheDocument()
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
  expect(within(screen.getByRole('region', { name: 'Review' })).getByRole('list', { name: 'Words to review' })).toBeInTheDocument()
  first.unmount()
  seedProgress([learnItem(wordId(word.id), Date.now() - 2 * DAY), learnItem(kanjiId('一'), Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByRole('list', { name: 'Kanji and words to review' })).toBeInTheDocument()
})

test('ready kana are named on the review card', () => {
  startAt('kana', [learnItem('kana:あ', Date.now() - 2 * DAY)])
  renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByRole('list', { name: 'Kana to review' })).toBeInTheDocument()
})

test('a learner who reads kana has a second path: verb forms, one form a lesson', async () => {
  startAt('N5', [learnItem('form:masu', Date.now())])
  renderWithProgress(<Home />)
  const card = await screen.findByRole('region', { name: 'Verb forms' })
  expect(within(card).getByText('polite negative')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: 'Verb forms: 1 of 16' })).toBeInTheDocument()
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
  expect(await screen.findByRole('list', { name: 'Verb forms to review' })).toBeInTheDocument()
})

test('a learner who reads kana also has grammar: the next three patterns, and how far through N5', async () => {
  startAt('N5', [learnItem('grammar:n5-desu', Date.now())])
  renderWithProgress(<Home />)
  const card = await screen.findByRole('region', { name: 'Grammar' })
  for (const p of ['〜ではありません', '〜でした', '〜だ']) expect(within(card).getByText(p)).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: 'N5 grammar: 1 of 94' })).toBeInTheDocument()
  expect(within(card).getByRole('link', { name: 'Learn 3 patterns' })).toHaveAttribute('href', '/grammar')
})

test('the review card offers free practice, and Practice anyway once everything is reviewed', async () => {
  const user = userEvent.setup()
  seedProgress([learnItem(kanjiId('一'), Date.now() - 2 * DAY)])
  const { unmount } = renderWithProgress(<Home />)
  await user.click(within(screen.getByRole('region', { name: 'Review' })).getByRole('button', { name: 'Practice freely' }))
  expect(await screen.findByRole('heading', { name: 'What to practice' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Practice 1 tile' })).toBeEnabled() // 一 and the words taught on its card are one item
  unmount()
  seedProgress([learnItem(kanjiId('一'), Date.now())])
  renderWithProgress(<Home />)
  expect(within(screen.getByRole('region', { name: 'Review' })).getByRole('button', { name: 'Practice anyway' })).toBeInTheDocument()
})

describe('a path behind the kanji goes first (bet 1)', () => {
  const regions = () => screen.getAllByRole('region').map((r) => r.getAttribute('aria-labelledby') && within(r).getByRole('heading').textContent)
  const forms = (keys: string[], at = Date.now()) => keys.map((k) => learnItem(`form:${k}`, at))
  const patterns = (ids: string[], at = Date.now()) => ids.map((id) => learnItem(`grammar:${id}`, at))

  test('verb forms behind: Verb forms first, Learn new last, and its button is the filled one', async () => {
    await loadAllLevels()
    startAt('N4')
    renderWithProgress(<Home />)
    expect(regions()).toEqual(['Verb forms', 'Review', 'Grammar', 'Learn new'])
    expect(screen.getByRole('link', { name: 'Learn this form' })).toHaveAttribute('data-variant', 'default')
    expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('data-variant', 'secondary')
  })

  test('grammar behind: Grammar first, Verb forms third', async () => {
    await loadAllLevels()
    startAt('N4', forms(['masu']))
    renderWithProgress(<Home />)
    expect(regions()).toEqual(['Grammar', 'Review', 'Verb forms', 'Learn new'])
    expect(screen.getByRole('link', { name: 'Learn 3 patterns' })).toHaveAttribute('data-variant', 'default')
  })

  test('with a review due, Start review keeps the filled button', async () => {
    await loadAllLevels()
    startAt('N4', forms(['masu'], Date.now() - 2 * DAY))
    renderWithProgress(<Home />)
    expect(regions()[0]).toBe('Grammar')
    expect(screen.getByRole('link', { name: 'Start review' })).toHaveAttribute('data-variant', 'default')
    expect(screen.getByRole('link', { name: 'Learn 3 patterns' })).toHaveAttribute('data-variant', 'secondary')
  })

  test('nothing behind: Today as usual', () => {
    startAt('N5')
    renderWithProgress(<Home />)
    expect(regions()).toEqual(['Learn new', 'Review', 'Verb forms', 'Grammar'])
    expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('data-variant', 'default')
  })

  test('the next pattern waits for a form: no grammar lesson, the button leads to verb forms', async () => {
    const { GRAMMAR_INDEX } = await import('@/content/grammar')
    startAt('N5', patterns(GRAMMAR_INDEX.slice(0, 28).map((p) => p.id)))
    renderWithProgress(<Home />)
    const card = screen.getByRole('region', { name: 'Grammar' })
    expect(within(card).queryByRole('link', { name: /Learn \d pattern/ })).not.toBeInTheDocument()
    expect(card).toHaveTextContent('This pattern uses the polite negative (〜ません). It opens once you’ve learned that form.')
    expect(within(card).getByRole('link', { name: 'Learn verb forms' })).toHaveAttribute('href', '/verbs')
    expect(within(card).getByRole('link', { name: 'Learn verb forms' })).toHaveAttribute('data-variant', 'secondary')
  })
})
