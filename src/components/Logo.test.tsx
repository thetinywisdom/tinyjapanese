import { fireEvent, render, screen } from '@testing-library/react'
import { Logo } from './Logo'

beforeEach(() => sessionStorage.clear())

test('reads as one name, Komichi', () => {
  render(<Logo />)
  expect(screen.getByRole('img', { name: 'Komichi' })).toBeInTheDocument()
})

test('writes こ み ち the first time in a visit, then stays still', () => {
  const { unmount } = render(<Logo />)
  expect(screen.getByRole('img', { name: 'Komichi' })).toHaveAttribute('data-play')
  unmount()
  render(<Logo />)
  expect(screen.getByRole('img', { name: 'Komichi' })).not.toHaveAttribute('data-play')
})

test('a mouse over the logo plays the flip again', () => {
  sessionStorage.setItem('komichi.logo-played', '1')
  render(<Logo />)
  const logo = screen.getByRole('img', { name: 'Komichi' })
  expect(logo).not.toHaveAttribute('data-play')
  fireEvent.pointerEnter(logo, { pointerType: 'touch' })
  expect(logo).not.toHaveAttribute('data-play')
  fireEvent.pointerEnter(logo, { pointerType: 'mouse' })
  expect(logo).toHaveAttribute('data-play')
})
