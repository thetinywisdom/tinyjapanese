import { screen, waitFor } from '@testing-library/react'
import { emptyProgress, STORAGE_KEY } from '@/lib/progress/store'
import { renderWithProgress } from '@/test/progress'
import { AppRoutes } from './App'

beforeEach(() => localStorage.clear())

/** A learner who has already chosen where to start, so Today shows instead of the welcome. */
const started = () =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...emptyProgress(), settings: { ...emptyProgress().settings, startLevel: 'kana' } }))

test('a first visit opens the welcome', async () => {
  renderWithProgress(<AppRoutes />)
  expect(await screen.findByRole('heading', { level: 1, name: 'First, let’s find your level' }, { timeout: 3000 })).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
})

test('renders the home page once a start is chosen', () => {
  started()
  renderWithProgress(<AppRoutes />)
  expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
})

test('/learn starts a lesson', async () => {
  renderWithProgress(<AppRoutes />, '/learn')
  expect(await screen.findByRole('heading', { level: 1, name: /^Learn (kana|N5 kanji)$/ })).toBeInTheDocument()
})

test('going to another page moves focus to its heading and names the tab after it', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  started()
  renderWithProgress(<AppRoutes />)
  await user.click(screen.getByRole('link', { name: 'Settings' }))
  const h1 = await screen.findByRole('heading', { level: 1, name: 'Settings' })
  await waitFor(() => expect(h1).toHaveFocus())
  expect(document.title).toBe('Settings · Komichi')
})

test('a page that loads late still gets the focus', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  renderWithProgress(<AppRoutes />, '/settings')
  await user.click(await screen.findByRole('link', { name: /About and credits/ }))
  const h1 = await screen.findByRole('heading', { level: 1, name: 'About' })
  await waitFor(() => expect(h1).toHaveFocus())
})

test('the dock shows on Today, Progress and Settings, and nowhere else', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  started()
  renderWithProgress(<AppRoutes />)
  const main = () => screen.queryByRole('navigation', { name: 'Main' })
  expect(main()).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
  await user.click(screen.getByRole('link', { name: 'Progress' }))
  await screen.findByRole('heading', { level: 1, name: 'Progress' })
  // On Progress the tab holds the filter; Today shrinks to its icon.
  expect(screen.getByRole('button', { name: /^Progress, showing All tiles/ })).toHaveAttribute('aria-current', 'page')
  await user.click(screen.getByRole('link', { name: 'Settings' }))
  await user.click(await screen.findByRole('link', { name: /About and credits/ }))
  await screen.findByRole('heading', { level: 1, name: 'About' })
  expect(main()).not.toBeInTheDocument()
  // Every page without the dock has a way back.
  await user.click(screen.getByRole('button', { name: 'Settings' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
})

test('the dock stays on the screen, outside the page, so it never scrolls away with it', async () => {
  renderWithProgress(<AppRoutes />, '/progress')
  const dock = await screen.findByRole('navigation', { name: 'Main' })
  expect(dock.closest('main')).toBeNull()
})
