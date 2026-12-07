import { entranceDelay } from './ItemRow'

test('tiles come in one after another, the gaps shortening as they go', () => {
  const delays = [0, 1, 2, 3, 4].map(entranceDelay)
  expect(delays).toEqual([0, 60, 109, 150, 183])
})
