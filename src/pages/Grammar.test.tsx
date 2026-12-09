import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loadGrammar } from '@/content/grammar'
import course from '@/content/course'
import { grammarId } from '@/learn/grammar'
import { courseItem, lessonQuestions } from '@/learn/lesson'
import { seeded } from '@/learn/random'
import { DAY, learnItem } from '@/learn/schedule'
import { renderWithProgress, seedProgress, storedItems } from '@/test/progress'
import Grammar from './Grammar'
import Review from './Review'

beforeEach(() => localStorage.clear())

test('a grammar lesson teaches three patterns, each with examples, then practices and saves them', async () => {
  const user = userEvent.setup()
  await loadGrammar()
  renderWithProgress(<Grammar seed={2} />, '/grammar')
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn N5 grammar' })).toBeInTheDocument()
  const card = screen.getByRole('article', { name: '〜です' })
  expect(within(card).getByText('is, am, are (polite)')).toBeInTheDocument()
  expect(within(card).getByText('noun / adjective + です')).toBeInTheDocument()
  expect(within(within(card).getAllByRole('list')[0]).getAllByRole('listitem')).toHaveLength(3)
  expect(within(card).getByText('I am a student.')).toBeInTheDocument()
  // Each example links to its sentence on Tatoeba, where it comes from.
  expect(within(card).getByRole('link', { name: 'Example 1 on Tatoeba' })).toHaveAttribute(
    'href',
    'https://tatoeba.org/en/sentences/show/157843',
  )
  // …and names who wrote the sentence and its translation, as Tatoeba’s CC BY licence asks.
  expect(within(card).getByText('by arnab and CK')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Practice these 3' }))
  await user.click(screen.getByRole('button', { name: 'Start practice' }))
  const items = ['n5-desu', 'n5-dewa-arimasen', 'n5-deshita'].map((id) => courseItem(course, grammarId(id))!)
  for (const q of lessonQuestions(items, course, seeded(2))) {
    await user.click(screen.getByRole('button', { name: q.type === 'grammar-blank' || q.type === 'meaning' ? q.answer : '' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
  }
  expect(await screen.findByRole('heading', { level: 1, name: 'You learned 3 grammar patterns' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'N5 grammar: 3 of 94' })).toBeInTheDocument()
  expect(Object.keys(storedItems()).sort()).toEqual(['grammar:n5-deshita', 'grammar:n5-desu', 'grammar:n5-dewa-arimasen'])
})

test('a learned pattern comes back in review once grammar has loaded', async () => {
  seedProgress([{ ...learnItem('grammar:n5-desu', Date.now() - 40 * DAY), reviews: 0 }])
  renderWithProgress(<Review seed={1} />, '/review')
  expect(await screen.findByText('Fill the gap')).toBeInTheDocument()
})

test('when the next pattern waits for a verb form, there is no lesson: the page shows the pattern and the way to the form', async () => {
  const { GRAMMAR_INDEX } = await import('@/content/grammar')
  await loadGrammar()
  seedProgress(GRAMMAR_INDEX.slice(0, 28).map((p) => learnItem(grammarId(p.id), Date.now())))
  renderWithProgress(<Grammar seed={2} />, '/grammar')
  expect(await screen.findByRole('heading', { level: 1, name: /〜ない/ })).toHaveAttribute('lang', 'ja')
  expect(screen.getByText(/It opens once you’ve learned that form/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Learn verb forms' })).toHaveAttribute('href', '/verbs')
  expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/')
  expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
})
