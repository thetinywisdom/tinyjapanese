import { render, screen } from '@testing-library/react'
import { Celebration, CELEBRATIONS, celebrationFor, DEFAULT_CELEBRATION, GINKGO_MIX, GINKGO_STYLES, seasonOf } from './Celebration'
import { streakCheer } from './StreakBadge'

const day = (month: number) => new Date(2026, month - 1, 15)

test('lessons take turns between the default and what falls this season', () => {
  expect([0, 2, 4].map((n) => celebrationFor(n, day(12)))).toEqual([DEFAULT_CELEBRATION, DEFAULT_CELEBRATION, DEFAULT_CELEBRATION])
  expect(celebrationFor(1, day(1))).toBe('snow')
  expect(celebrationFor(1, day(7))).toBe('summer-leaves')
  expect([1, 3, 5].map((n) => celebrationFor(n, day(4)))).toEqual(['sakura', 'dandelion', 'sakura'])
  expect([1, 3].map((n) => celebrationFor(n, day(10)))).toEqual(['momiji', 'ginkgo'])
})

test('the seasons follow the months in Japan', () => {
  expect([1, 3, 6, 9, 12].map((m) => seasonOf(day(m)))).toEqual(['winter', 'spring', 'summer', 'autumn', 'winter'])
})

test('there are ten ginkgo drawings, and lessons mix five of them', () => {
  expect(new Set(GINKGO_STYLES.map((g) => g.name)).size).toBe(10)
  expect(GINKGO_MIX.map((i) => GINKGO_STYLES[i].name)).toEqual(['Classic', 'Two lobes', 'Wide fan', 'Tall', 'Scalloped'])
})

test.each(CELEBRATIONS)('the %s celebration cheers in words and keeps its decoration from screen readers', (kind) => {
  const { container } = render(<Celebration kind={kind} />)
  expect(screen.getByText(/!$/)).toBeVisible()
  for (const fx of container.querySelectorAll('[data-fx], svg')) expect(fx.closest('[aria-hidden="true"]')).not.toBeNull()
})

test('a longer run earns bigger words', () => {
  expect([3, 5, 7, 10].map(streakCheer)).toEqual(['Nice!', 'On a roll!', 'Great run!', 'Unstoppable!'])
})
