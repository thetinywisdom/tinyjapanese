import { describe, expect, it } from 'vitest'
import { cleanEmail } from './email'

describe('cleanEmail', () => {
  it('trims an email that looks complete', () => {
    expect(cleanEmail('  name@example.com ')).toBe('name@example.com')
  })

  it.each(['', 'name', 'name@', 'name@example', 'name@example.', 'name@example.c', '@example.com', 'na me@example.com', 'a@b@example.com', `${'a'.repeat(250)}@b.co`])('refuses %j', (email) => {
    expect(cleanEmail(email)).toBeNull()
  })
})
