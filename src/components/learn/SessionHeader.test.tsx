import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SessionHeader } from './SessionHeader'

function renderAt(ui: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/learn']}>
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/learn" element={ui} />
      </Routes>
    </MemoryRouter>,
  )
}

test('the way home is always there, and says how far along the session is', () => {
  renderAt(<SessionHeader heading title="Learn" pos={1} total={5} label="Lesson progress" />)
  expect(screen.getByRole('heading', { level: 1, name: 'Learn' })).toBeInTheDocument()
  expect(screen.getByText('2 of 5')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Leave and go to Today' })).toHaveAttribute('href', '/')
})

test('a single step shows no count and no bar', () => {
  renderAt(<SessionHeader title="Write" pos={0} total={1} />)
  expect(screen.queryByText('1 of 1')).not.toBeInTheDocument()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})

test('leaving a practice asks first; Keep going stays, Leave goes home', async () => {
  const user = userEvent.setup()
  renderAt(<SessionHeader title="Practice" pos={0} total={3} confirm="Nothing is lost." />)
  await user.click(screen.getByRole('button', { name: 'Leave and go to Today' }))
  expect(screen.getByRole('alertdialog', { name: 'Leave this round?' })).toHaveTextContent('Nothing is lost.')
  await user.click(screen.getByRole('button', { name: 'Keep going' }))
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(screen.getByText('Practice')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Leave and go to Today' }))
  await user.click(screen.getByRole('button', { name: 'Leave round' }))
  expect(await screen.findByText('Home page')).toBeInTheDocument()
})
