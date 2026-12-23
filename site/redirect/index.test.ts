// @vitest-environment node
import { expect, it } from 'vitest'
import worker from './index'

it.each(['https://getkomichi.app', 'https://www.getkomichi.app', 'https://www.getkomichi.com', 'https://www.nobimichi.com'])('leads %s to the main address, keeping the path and query', (from) => {
  const res = worker.fetch(new Request(`${from}/x?y=1`))
  expect(res.status).toBe(301)
  expect(res.headers.get('location')).toBe('https://nobimichi.com/x?y=1')
})
