import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { STORAGE_KEY } from '@/lib/progress/store'
import { renderWithProgress } from '@/test/progress'
import { AppRoutes } from '@/App'

beforeEach(() => localStorage.clear())

const startLevel = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.startLevel

async function climb(user: ReturnType<typeof userEvent.setup>) {
  renderWithProgress(<AppRoutes />)
  await user.click(await screen.findByRole('button', { name: 'Get started' }))
  expect(screen.getByRole('heading', { level: 1, name: 'First, let’s find your level' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start' }))
}

test('a brand-new learner is welcomed and can start from zero', async () => {
  const user = userEvent.setup()
  renderWithProgress(<AppRoutes />)
  expect(await screen.findByText('Japanese in tiny lessons, at your own pace')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Get started' }))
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

test('Not yet on the first kana starts with kana, and Back undoes each step', async () => {
  const user = userEvent.setup()
  await climb(user)
  await user.click(screen.getByRole('button', { name: 'Not yet' }))
  expect(screen.getByText('Sounds like “a”')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('heading', { level: 1, name: /How do you read this\?/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Not yet' }))
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('heading', { level: 1, name: 'You’ve learned your first kana' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Your lessons start with kana' })).toBeInTheDocument()
  expect(screen.getByText('Change it anytime in Settings.')).toBeInTheDocument()
})

test('reading every stone starts with N3, the highest start for now', async () => {
  const user = userEvent.setup()
  await climb(user)
  for (const a of ['a', 'ka', 'まいにち', 'うんどう', 'じょうほう', 'こうぞう', 'あいまい']) await user.click(screen.getByRole('button', { name: a }))
  expect(screen.getByRole('heading', { level: 1, name: 'You can read N1 words' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Your lessons start with N3' })).toBeInTheDocument()
  expect(screen.getByText('N3 is the highest start for now. N2 and N1 are on the way.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Choose where to start' }))
  expect(startLevel()).toBe('N3')
  // The climb counts as the kana and kanji placement.
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).settings.placement).toEqual({ kana: 'N3' })
  // Settings opens on Where lessons start, with the picked level focused.
  expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  expect(document.activeElement).toHaveAttribute('role', 'radio')
  expect(document.activeElement).toHaveAttribute('data-state', 'checked')
})
