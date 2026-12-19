import { useRef, useState } from 'react'
import { cleanEmail } from '../../site/src/email'
import { ownPhone, sendPhone, sendSignup, type Phone } from './signup'

/** The form is on the page twice: at the top and at the end. */
export type Place = 'top' | 'end'
export type SignupState = 'ready' | 'empty' | 'incomplete' | 'sending' | 'busy' | 'failed' | 'joined'
/** The question after it, "Which phone do you use?". They're on the list in every one of these. */
export type AnswerState = 'asked' | 'none' | 'sending' | 'done'

/** One sign-up for both forms: they share the email and the answer, and a message shows only at the form that was used. */
export function useSignup() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<SignupState>('ready')
  const [place, setPlace] = useState<Place | null>(null)
  const [phone, setPhone] = useState<Phone | null>(() => ownPhone())
  /** They chose it themselves. Until then it's the phone they're on. */
  const [picked, setPicked] = useState(false)
  const [answer, setAnswer] = useState<AnswerState>('asked')
  /** They can join at one form and answer at the other. */
  const [answeredAt, setAnsweredAt] = useState<Place | null>(null)
  /** Who joined, for the answer. Only in memory. */
  const who = useRef({ email: '', pass: '' })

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
      void sendSignup(clean, website).then(({ state, pass }) => {
        who.current = { email: clean, pass }
        setState(state)
      })
      return true
    },
    phone,
    picked,
    answer,
    answeredAt,
    choose(next: Phone) {
      if (answer === 'sending') return
      if (next !== phone) setPicked(true)
      setPhone(next)
      setAnswer('asked')
    },
    /** False when no phone is chosen yet. */
    sendAnswer(from: Place): boolean {
      if (answer === 'sending') return true
      setAnsweredAt(from)
      if (!phone) {
        setAnswer('none')
        return false
      }
      setAnswer('sending')
      void sendPhone(who.current.email, phone, who.current.pass).then(() => setAnswer('done'))
      return true
    },
  }
}
export type Signup = ReturnType<typeof useSignup>
