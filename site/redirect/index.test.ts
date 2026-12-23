// @vitest-environment node
import { expect, it } from 'vitest'
import worker from './index'

// The old addresses lead there for now (302), so the site can go back to them. www.nobimichi.com belongs to it for good.
it.each([
  ['https://getkomichi.app', 302],
  ['https://www.getkomichi.app', 302],
  ['https://www.getkomichi.com', 302],
  ['https://www.nobimichi.com', 301],
])('leads %s to the main address, keeping the path and query', (from, status) => {
  const res = worker.fetch(new Request(`${from}/x?y=1`))
  expect(res.status).toBe(status)
  expect(res.headers.get('location')).toBe('https://nobimichi.com/x?y=1')
})
