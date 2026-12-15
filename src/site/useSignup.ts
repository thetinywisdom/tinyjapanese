import { useState } from 'react'
import { cleanEmail } from '../../site/src/email'
import { sendSignup } from './signup'

/** The form is on the page twice: at the top and at the end. */
export type Place = 'top' | 'end'
export type SignupState = 'ready' | 'empty' | 'incomplete' | 'sending' | 'failed' | 'joined'

/** One sign-up for both forms: they share the email, and a message shows only at the form that was used. */
export function useSignup() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<SignupState>('ready')
  const [place, setPlace] = useState<Place | null>(null)

  return {
    email,
    state,
    place,
    type(value: string) {
      setEmail(value)
      setState('ready')
    },
    /** `website` is the hidden field that only scripts fill. False when the email needs a fix first. */
    submit(from: Place, website: string): boolean {
      if (state === 'sending') return true
      setPlace(from)
      const clean = cleanEmail(email)
      if (!clean) {
        setState(email.trim() ? 'incomplete' : 'empty')
        return false
      }
      setState('sending')
      void sendSignup(clean, website).then((joined) => setState(joined ? 'joined' : 'failed'))
      return true
    },
  }
}
export type Signup = ReturnType<typeof useSignup>
