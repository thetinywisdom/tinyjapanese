import { expect, test } from 'vitest'
import { confirmWords } from './confirm'

test('with the confirmation email on, both lines say an email is coming', () => {
  expect(confirmWords(true)).toEqual({
    doneBody: 'Check your email to confirm. Then I’ll email you when Komichi opens.',
    privacy: 'Kit sends you one email to confirm your address.',
  })
})

test('with it off, neither line promises an email now', () => {
  expect(confirmWords(false)).toEqual({ doneBody: 'I’ll email you when Komichi opens.', privacy: 'Joining doesn’t send you an email right away.' })
})
