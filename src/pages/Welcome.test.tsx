import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { STORAGE_KEY } from '@/lib/progress/store'
import { verbStage } from '@/learn/placement'
import { seeded } from '@/learn/random'
import { renderWithProgress, storedItems } from '@/test/progress'
import Placement from './Placement'
import { AppRoutes } from '@/App'

beforeEach(() => localStorage.clear())

const startLevel = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel

async function climb(user: ReturnType<typeof userEvent.setup>) {
  renderWithProgress(<AppRoutes />)
  // The wordmark plays, then its stones flip into the stair: no splash screen to tap through.
  expect(await screen.findByRole('heading', { level: 1, name: 'First, let’s find your level' }, { timeout: 3000 })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Previous step' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start' }))
}

test('a brand-new learner is welcomed and can start from zero', async () => {
  const user = userEvent.setup()
  renderWithProgress(<AppRoutes />)
  await screen.findByRole('heading', { level: 1, name: 'First, let’s find your level' }, { timeout: 3000 })
  await user.click(screen.getByRole('button', { name: 'I’m new to Japanese' }))
  expect(startLevel()).toBe('kana')
})

test('the climb stops at the first miss, teaches it, and lessons start at its level', async () => {
  const user = userEvent.setup()
  await climb(user)
  expect(screen.getByRole('heading', { level: 1, name: /How do you read this\?/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'a' }))
  await user.click(screen.getByRole('button', { name: 'ka' }))
  await user.click(screen.getByRole('button', { name: 'まいにち' }))
  // a wrong pick counts as "Not yet"
  await user.click(screen.getByRole('button', { name: 'うんてん' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Let’s learn this one' })).toBeInTheDocument()
  expect(screen.getByText('exercise')).toBeInTheDocument()
  expect(screen.getByText('うんどう')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 1, name: 'You can read N5 words' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Your lessons start with N4' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: '166 to learn' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start first lesson' }))
  expect(startLevel()).toBe('N4')
})

test('after a miss, Back shows the pick again, so it can be changed', async () => {
  const user = userEvent.setup()
  await climb(user)
  await user.click(screen.getByRole('button', { name: 'o' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Let’s learn this one' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Previous step' }))
  expect(screen.getByRole('button', { name: 'o' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'a' })).toHaveAttribute('aria-pressed', 'false')
  await user.click(screen.getByRole('button', { name: 'a' }))
  expect(screen.getByRole('heading', { level: 1, name: /And this one\?/ })).toBeInTheDocument()
})

test('Not yet on the first kana starts with kana, and Back undoes each step', async () => {
  const user = userEvent.setup()
  await climb(user)
  await user.click(screen.getByRole('button', { name: 'Not yet' }))
  expect(screen.getByText('Sounds like “a”')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Previous step' }))
  expect(screen.getByRole('heading', { level: 1, name: /How do you read this\?/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Not yet' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 1, name: 'You’ve learned your first kana' })).toBeInTheDocument()
  // Starting with kana, the verb and grammar tests wait for later.
  expect(screen.queryByRole('button', { name: 'Continue to verb test' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Your lessons start with kana' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Choose where to start' })).toBeInTheDocument()
})

test('reading every stone starts with N3, the highest start for now', async () => {
  const user = userEvent.setup()
  await climb(user)
  for (const a of ['a', 'ka', 'まいにち', 'うんどう', 'じょうほう', 'こうぞう', 'あいまい']) await user.click(screen.getByRole('button', { name: a }))
  expect(screen.getByRole('heading', { level: 1, name: 'You can read N1 words' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Your lessons start with N3' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Choose where to start' }))
  expect(startLevel()).toBe('N3')
  // The climb counts as the kana and kanji placement.
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ kana: 'N3' })
  // Settings opens on Where lessons start, with the picked level focused.
  expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  expect(document.activeElement).toHaveAttribute('role', 'radio')
  expect(document.activeElement).toHaveAttribute('data-state', 'checked')
})

test('past kana, Continue goes on to the verb forms and grammar tests, and Back returns to the stair', async () => {
  const user = userEvent.setup()
  await climb(user)
  for (const a of ['a', 'ka', 'まいにち']) await user.click(screen.getByRole('button', { name: a }))
  await user.click(screen.getByRole('button', { name: 'Not yet' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Continue to verb test' }))
  expect(startLevel()).toBe('N4')
  expect(await screen.findByRole('heading', { level: 1, name: 'Verb forms test' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Your level' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Your lessons start with N4' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continue to verb test' }))
  await user.click(await screen.findByRole('button', { name: 'Skip this test' }))
  // Grammar loads on demand: its bar shows first, then the intro, so wait for the intro’s button.
  const skip = await screen.findByRole('button', { name: 'Skip this test' }, { timeout: 5000 })
  expect(screen.getByRole('heading', { level: 1, name: 'Grammar test' })).toBeInTheDocument()
  await user.click(skip)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ kana: 'N4' })
})

test('the verb forms result goes on to grammar, and the first lesson saves both', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Placement first seed={1} />, '/placement/first')
  await user.click(await screen.findByRole('button', { name: 'Start the test' }))
  for (const q of verbStage('N5', seeded(1))) await user.click(screen.getByRole('button', { name: q.answer }))
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N4 verb forms' })).toBeInTheDocument()
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull() // nothing saved yet
  await user.click(screen.getByRole('button', { name: 'Continue to grammar test' }))
  await user.click(await screen.findByRole('button', { name: 'Start the test' }))
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Not sure' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Start with N5 grammar' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start first lesson' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ verbs: 'N4', grammar: 'N5' })
  expect(Object.keys(storedItems()).filter((id) => id.startsWith('form:'))).toHaveLength(8)
})
