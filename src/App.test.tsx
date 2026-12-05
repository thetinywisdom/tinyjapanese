import { screen } from '@testing-library/react'
import { renderWithProgress } from '@/test/progress'
import { AppRoutes } from './App'

beforeEach(() => localStorage.clear())

test('renders the home page', () => {
  renderWithProgress(<AppRoutes />)
  expect(screen.getByRole('heading', { level: 1, name: /tiny japanese/i })).toBeInTheDocument()
})

test('/learn starts a lesson', () => {
  renderWithProgress(<AppRoutes />, '/learn')
  expect(screen.getByRole('heading', { level: 1, name: 'Lesson' })).toBeInTheDocument()
})
