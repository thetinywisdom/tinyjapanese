import { render, screen } from '@testing-library/react'
import { Celebration, CELEBRATIONS, celebrationFor } from './Celebration'
import { streakCheer } from './StreakBadge'

test('there are ten celebrations, and lesson after lesson takes them in turn', () => {
  expect(new Set(CELEBRATIONS).size).toBe(10)
  expect(CELEBRATIONS.map((_, i) => celebrationFor(i))).toEqual([...CELEBRATIONS])
  expect(celebrationFor(1234 + 1)).not.toBe(celebrationFor(1234))
})

test.each(CELEBRATIONS)('the %s celebration cheers in words and keeps its decoration from screen readers', (kind) => {
  const { container } = render(<Celebration kind={kind} />)
  expect(screen.getByText(/!$/)).toBeVisible()
  for (const fx of container.querySelectorAll('[data-fx], [data-fx-keep], svg')) expect(fx.closest('[aria-hidden="true"]')).not.toBeNull()
})

test('a longer run earns bigger words', () => {
  expect([3, 5, 7, 10].map(streakCheer)).toEqual(['Nice!', 'On a roll!', 'Great run!', 'Unstoppable!'])
})
