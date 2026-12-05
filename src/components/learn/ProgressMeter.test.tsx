import { render, screen } from '@testing-library/react'
import { ProgressMeter } from './ProgressMeter'

test('the bar tells a screen reader how far along it is', () => {
  render(<ProgressMeter done={23} total={79} text="N5 kanji learned" />)
  const bar = screen.getByRole('progressbar', { name: '23 of 79 N5 kanji learned' })
  expect(bar).toHaveAttribute('aria-valuenow', String((23 / 79) * 100))
})

test('given where it started, the bar grows from there, while saying the new value straight away', () => {
  render(<ProgressMeter done={5} from={0} total={79} text="N5 kanji learned" />)
  const bar = screen.getByRole('progressbar', { name: '5 of 79 N5 kanji learned' })
  expect(bar).toHaveAttribute('aria-valuenow', String((5 / 79) * 100))
  const fill = bar.querySelector('[data-slot="progress-indicator"]') as HTMLElement
  expect(fill.style.getPropertyValue('--bar-from')).toBe('translateX(-100%)')
})
