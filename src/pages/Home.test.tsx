import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Home from './Home'

test('small orange text is used only in the dark theme', () => {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )
  const word = screen.getByText('こつこつ')
  expect(word).not.toHaveClass('text-primary')
  expect(word).toHaveClass('dark:text-primary')
})
