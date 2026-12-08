// @vitest-environment node
import { expect, it } from 'vitest'
import worker from './index'

it('leads to the main address, keeping the path and query', () => {
  const res = worker.fetch(new Request('https://getkomichi.app/x?y=1'))
  expect(res.status).toBe(301)
  expect(res.headers.get('location')).toBe('https://getkomichi.com/x?y=1')
})
