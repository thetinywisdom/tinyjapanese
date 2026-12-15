import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Reason } from './Japanese'

it('keeps "is" on the same line as the reading after it', () => {
  const { container } = render(<Reason parts={[{ japanese: [{ text: '車' }] }, { english: ' is ' }, { japanese: [{ text: 'しゃ' }] }, { english: ' here. This is fine.' }]} />)
  expect(container.textContent).toBe('車 is しゃ here. This is fine.')
})
