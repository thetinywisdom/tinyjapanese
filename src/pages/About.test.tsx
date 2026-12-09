import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import About from './About'

test('links to the Credits page, where every source is credited', () => {
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'Sources and licences' })).toHaveAttribute('href', '/credits')
})
