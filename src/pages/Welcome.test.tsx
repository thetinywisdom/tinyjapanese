import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import course from '@/content/course'
import { placementStage, verbStage } from '@/learn/placement'
import { seeded } from '@/learn/random'
import { STORAGE_KEY } from '@/lib/progress/store'
import { renderWithProgress, storedItems } from '@/test/progress'
import { AppRoutes } from '@/App'
import Placement from './Placement'

beforeEach(() => localStorage.clear())

const settings = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings

test('a brand-new learner is welcomed and can start from zero', async () => {
  const user = userEvent.setup()
  renderWithProgress(<AppRoutes />)
  expect(await screen.findByText('Japanese in tiny lessons, at your own pace')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Get started' }))
  await user.click(screen.getByRole('button', { name: 'I’m new to Japanese' }))
  expect(settings().startLevel).toBe('kana')
})

test('Start opens Find your level on its first question, and Back from there returns to the welcome', async () => {
  const user = userEvent.setup()
  renderWithProgress(<AppRoutes />)
  await user.click(await screen.findByRole('button', { name: 'Get started' }))
  expect(screen.getByRole('heading', { level: 1, name: 'First, let’s find your level' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start' }))
  expect(await screen.findByText('What sound is this?')).toBeInTheDocument()
  expect(screen.getByText('1 of 8')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Previous question' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'First, let’s find your level' })).toBeInTheDocument()
})

test('not knowing the kana goes straight to the first lesson, starting with kana', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Placement first seed={1} />, '/placement/first')
  await screen.findByText('What sound is this?')
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with kana' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start first lesson' }))
  expect(settings().startLevel).toBe('kana')
  expect(settings().placement).toEqual({ kana: 'Kana' })
})

test('the three tests run one after another, Back finds each as it was, and the first lesson saves them all', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Placement first seed={1} />, '/placement/first')
  await screen.findByText('What sound is this?')
  // Kana and kanji: every kana, no kanji.
  const rng = seeded(1)
  for (const q of placementStage('kana', course, rng)) await user.click(screen.getByRole('button', { name: q.answer }))
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N5 kanji' })).toBeInTheDocument()
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull() // nothing saved yet
  await user.click(screen.getByRole('button', { name: 'Continue' }))

  // Verb forms: its intro, and Back to the kanji result as it was.
  expect(screen.getByRole('heading', { level: 1, name: 'Verb forms test' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N5 kanji' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await user.click(screen.getByRole('button', { name: 'Start the test' }))
  const n5 = verbStage('N5', seeded(1))
  for (const q of n5) await user.click(screen.getByRole('button', { name: q.answer }))
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N4 verb forms' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue' }))

  // Grammar can be skipped, which starts the first lesson.
  expect(await screen.findByRole('heading', { level: 1, name: 'Grammar test' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Skip this test' }))
  expect(settings().startLevel).toBe('N5')
  expect(settings().placement).toEqual({ kana: 'N5', verbs: 'N4' })
  expect(Object.keys(storedItems()).filter((id) => id.startsWith('form:'))).toHaveLength(8)
})
