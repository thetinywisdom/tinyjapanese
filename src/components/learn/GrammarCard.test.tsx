import { exampleCredit } from './GrammarCard'

test('credits a Tatoeba example’s authors, once each, or says when none is recorded', () => {
  expect(exampleCredit({ author: 'arnab', enAuthor: 'CK' })).toBe('by arnab and CK')
  expect(exampleCredit({ author: 'CK', enAuthor: 'CK' })).toBe('by CK')
  expect(exampleCredit({ author: '', enAuthor: 'CK' })).toBe('by CK')
  expect(exampleCredit({ author: '', enAuthor: '' })).toBe('no recorded author')
})
