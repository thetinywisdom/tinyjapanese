import { expect, test } from 'vitest'
import { confirmWords } from './confirm'

test('with the confirmation email on, the done state names the one step left, and the privacy line says an email is coming', () => {
  expect(confirmWords(true)).toEqual({
    doneHead: 'Check your email',
    doneBody: 'Tap the link in the email I sent you, and you’re on the list.',
    privacy: 'Kit sends you one email to confirm your address.',
  })
})

test('with it off, neither line promises an email now', () => {
  expect(confirmWords(false)).toEqual({
    doneHead: 'You’re on the list',
    doneBody: 'I’ll email you when Komichi opens.',
    privacy: 'Joining doesn’t send you an email right away.',
  })
})
