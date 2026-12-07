import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProgress } from '@/test/progress'
import Write from './Write'

test('writing practice goes through each character: its strokes in order, then a space to trace it', async () => {
  const user = userEvent.setup()
  renderWithProgress(<Write />, '/write?c=七語')
  expect(await screen.findByRole('heading', { level: 1, name: 'Write 七' })).toBeInTheDocument()
  expect(await screen.findByText('2 strokes')).toBeInTheDocument()
  expect(screen.getByText('1 of 2')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'The strokes of 七, in order' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Watch again' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Write 語' })).toBeInTheDocument()
  expect(await screen.findByText('14 strokes')).toBeInTheDocument()
  // Only the new character is drawn; the last one is gone.
  expect(screen.getAllByRole('img').map((i) => i.getAttribute('aria-label'))).toEqual(['The strokes of 語, in order'])
  expect(screen.getByRole('link', { name: 'Done' })).toHaveAttribute('href', '/')
  // And back again to the one before.
  await user.click(screen.getByRole('button', { name: 'Previous' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Write 七' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
})

test('with nothing to write, the page offers a lesson and the way home instead of breaking', () => {
  renderWithProgress(<Write />, '/write')
  expect(screen.getByRole('heading', { level: 1, name: 'Writing practice' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/learn')
  expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/')
})
