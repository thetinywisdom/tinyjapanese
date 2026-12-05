import { render, screen } from '@testing-library/react'
import { Button } from './button'

test('renders a native button that presses to 0.96', () => {
  render(<Button>Start</Button>)
  const button = screen.getByRole('button', { name: 'Start' })
  expect(button.tagName).toBe('BUTTON')
  expect(button.className).toContain('enabled:active:scale-[0.96]')
})

test('a static button does not scale when pressed', () => {
  render(<Button static>Start</Button>)
  expect(screen.getByRole('button').className).not.toContain('active:scale')
})
