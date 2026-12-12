/**
 * Kit's confirmation email: does joining the list send one? This is Brian's question (a), and it must match the
 * setting on Kit's form. Three things change together: the done heading and line on every landing form, and one
 * sentence in Privacy section 3. The Writer's words for both settings are below.
 *
 * 'unknown' shows the 'off' words, for previews only. The deploy refuses 'unknown' (.github/workflows/site.yml).
 */
export const KIT_CONFIRM_EMAIL = 'unknown' as 'on' | 'off' | 'unknown'

export function confirmWords(on: boolean) {
  return on
    ? {
        doneHead: 'Check your email',
        doneBody: 'Tap the link in the email I sent you, and you’re on the list.',
        privacy: 'Kit sends you one email to confirm your address.',
      }
    : { doneHead: 'You’re on the list', doneBody: 'I’ll email you when Komichi opens.', privacy: 'Joining doesn’t send you an email right away.' }
}

export const CONFIRM = confirmWords(KIT_CONFIRM_EMAIL === 'on')
