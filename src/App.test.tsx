import { screen, waitFor } from '@testing-library/react'
import { renderWithProgress } from '@/test/progress'
import { AppRoutes } from './App'
import { SiteHeader } from '@/components/SiteHeader'
import { ThemeProvider } from '@/lib/theme-context'

beforeEach(() => localStorage.clear())

test('renders the home page', () => {
  renderWithProgress(<AppRoutes />)
  expect(screen.getByRole('heading', { level: 1, name: 'Where would you like to start?' })).toBeInTheDocument()
})

test('/learn starts a lesson', async () => {
  renderWithProgress(<AppRoutes />, '/learn')
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeInTheDocument()
})

test('going to another page moves focus to its heading and names the tab after it', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  renderWithProgress(
    <ThemeProvider choice="light" onChoiceChange={() => {}}>
      <SiteHeader />
      <AppRoutes />
    </ThemeProvider>,
  )
  await user.click(screen.getByRole('link', { name: 'Settings' }))
  const h1 = await screen.findByRole('heading', { level: 1, name: 'Settings' })
  await waitFor(() => expect(h1).toHaveFocus())
  expect(document.title).toBe('Settings · Tiny Japanese')
})

test('a page that loads late still gets the focus', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  renderWithProgress(
    <ThemeProvider choice="light" onChoiceChange={() => {}}>
      <SiteHeader />
      <AppRoutes />
    </ThemeProvider>,
  )
  await user.click(screen.getAllByRole('link', { name: 'About' })[0])
  const h1 = await screen.findByRole('heading', { level: 1, name: 'About' })
  await waitFor(() => expect(h1).toHaveFocus())
})

test('a page picked from the phone menu keeps the focus, not the menu button', async () => {
  const user = (await import('@testing-library/user-event')).default.setup()
  renderWithProgress(
    <ThemeProvider choice="light" onChoiceChange={() => {}}>
      <SiteHeader />
      <AppRoutes />
    </ThemeProvider>,
  )
  await user.click(screen.getByRole('button', { name: 'Menu' }))
  await user.click(await screen.findByRole('menuitem', { name: 'About' }))
  const h1 = await screen.findByRole('heading', { level: 1, name: 'About' })
  await new Promise((r) => setTimeout(r, 300))
  expect(h1).toHaveFocus()
})
