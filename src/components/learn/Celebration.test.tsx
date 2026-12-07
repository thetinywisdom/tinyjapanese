import { render, screen } from '@testing-library/react'
import { Celebration, CELEBRATIONS, celebrationFor, DEFAULT_CELEBRATION, GINKGO_MIX, GINKGO_STYLES, seasonOf } from './Celebration'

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

test.each(CELEBRATIONS)('the %s celebration keeps its decoration from screen readers, with no generic cheer', (kind) => {
  const { container } = render(<Celebration kind={kind} />)
  expect(screen.queryByText(/!$/)).toBeNull()
  for (const fx of container.querySelectorAll('[data-fx], svg')) expect(fx.closest('[aria-hidden="true"]')).not.toBeNull()
})

