import { render, screen } from '@testing-library/react'
import { Link, Route, Routes } from 'react-router'
import { AppRouter } from './router'

// The service worker’s scope is /tinyjapanese/; a home link without the slash leaves it, so an offline reload fails.
test('links home keep the trailing slash, and pages still match', () => {
  window.history.pushState({}, '', '/tinyjapanese/learn')
  render(
    <AppRouter>
      <Link to="/">home</Link>
      <Link to="/progress">progress</Link>
      <Routes>
        <Route path="/learn" element={<p>learn page</p>} />
      </Routes>
    </AppRouter>,
  )
  expect(screen.getByRole('link', { name: 'home' })).toHaveAttribute('href', '/tinyjapanese/')
  expect(screen.getByRole('link', { name: 'progress' })).toHaveAttribute('href', '/tinyjapanese/progress')
  expect(screen.getByText('learn page')).toBeInTheDocument()
})
