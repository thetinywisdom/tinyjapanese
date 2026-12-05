import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouteErrorBoundary } from './RouteErrorBoundary'

function Broken(): never {
  throw new Error('Failed to fetch dynamically imported module')
}

test('a page that fails to load offers a reload', async () => {
  const reload = vi.fn()
  const original = window.location
  Object.defineProperty(window, 'location', { configurable: true, value: { ...original, reload } })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <RouteErrorBoundary>
      <Broken />
    </RouteErrorBoundary>,
  )
  expect(screen.getByRole('heading', { name: "This page didn't load" })).toBeInTheDocument()
  expect(screen.getByText('A newer version of Tiny Japanese is probably ready.')).toBeInTheDocument()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Reload' }))
  expect(reload).toHaveBeenCalled()
  Object.defineProperty(window, 'location', { configurable: true, value: original })
})
