import { describe, expect, it } from 'vitest'
import { emailProblem, suggestEmail } from './email'

describe('emailProblem', () => {
  it('passes an address the Worker will take', () => {
    expect(emailProblem('kana@gmail.com')).toBeNull()
    expect(emailProblem('  kana@example.co.jp ')).toBeNull()
  })
  it('asks for an email when there is none, or no @', () => {
    expect(emailProblem('')).toBe('empty')
    expect(emailProblem('   ')).toBe('empty')
    expect(emailProblem('kana')).toBe('empty')
    expect(emailProblem('kana@')).toBe('empty')
  })
  it('points at the part after the @ when it has no dot', () => {
    expect(emailProblem('kana@gmail')).toBe('dot')
    expect(emailProblem('kana@localhost')).toBe('dot')
  })
  it('trusts the browser when it says the address is malformed', () => {
    expect(emailProblem('kana@gmail.com', false)).toBe('empty')
  })
})

describe('suggestEmail', () => {
  it('fixes common typos of big mail services', () => {
    expect(suggestEmail('kana@gmial.com')).toBe('kana@gmail.com')
    expect(suggestEmail('kana@gmail.con')).toBe('kana@gmail.com')
    expect(suggestEmail('kana@hotmial.com')).toBe('kana@hotmail.com')
    expect(suggestEmail('kana@outlok.com')).toBe('kana@outlook.com')
    expect(suggestEmail('kana@yahoo.co.jo')).toBe('kana@yahoo.co.jp')
    expect(suggestEmail('Kana.T@iclod.com')).toBe('Kana.T@icloud.com')
  })
  it('leaves known and unknown real domains alone', () => {
    expect(suggestEmail('kana@gmail.com')).toBeNull()
    expect(suggestEmail('kana@GMAIL.COM')).toBeNull()
    expect(suggestEmail('kana@gmx.com')).toBeNull()
    expect(suggestEmail('kana@u-tokyo.ac.jp')).toBeNull()
    expect(suggestEmail('kana@getkomichi.com')).toBeNull()
    expect(suggestEmail('kana@example.org')).toBeNull()
  })
  it('stays quiet when two services are equally close', () => {
    expect(suggestEmail('kana@email.com')).toBeNull()
  })
  it('needs something before the @', () => {
    expect(suggestEmail('@gmial.com')).toBeNull()
    expect(suggestEmail('gmial.com')).toBeNull()
  })
})
