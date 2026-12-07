import { screen } from '@testing-library/react'
import { renderWithProgress } from '@/test/progress'
import Grammar from './Grammar'
import Placement from './Placement'

vi.mock('@/content/data/grammar.json', () => {
  throw new Error('offline')
})

test('when grammar can\'t load, the page says so, with Try again and the way back', async () => {
  renderWithProgress(<Grammar />, '/grammar')
  // While it loads, the lesson's header and its way out are already there.
  expect(screen.getByRole('heading', { level: 1, name: 'Learn grammar' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { level: 1, name: "Grammar didn't load" })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/')
})

test('the grammar test says so too, with the way back to Settings', async () => {
  renderWithProgress(<Placement area="grammar" />, '/placement/grammar')
  expect(await screen.findByRole('heading', { level: 1, name: "Grammar didn't load" })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to Settings' })).toHaveAttribute('href', '/settings')
})
