import { useEffect, useLayoutEffect, useRef, type FormEvent, type Ref } from 'react'
import { Check } from './Check'
import { keepAboveKeyboard } from './keyboard'
import { scrollToMessage } from './scroll'
import type { Place, Signup } from './useSignup'

const SUPPORT = <a href="mailto:support@getkomichi.com">support@getkomichi.com</a>

type Props = { signup: Signup; place: Place; phone: boolean; fieldRef?: Ref<HTMLInputElement> }

/** The sign-up. It asks for an email and nothing else. A phone has shorter words, and says which emails come above the field. */
export function JoinForm({ signup: { email, state, place: used, type, submit }, place, phone, fieldRef }: Props) {
  const section = useRef<HTMLElement>(null)
  /** Puts back what keepAboveKeyboard changed while the field has the focus. */
  const away = useRef(() => {})
  // The field can go without a blur: when they've joined, or when the page closes.
  useEffect(() => () => away.current(), [])
  useEffect(() => {
    if (state === 'joined') away.current()
  }, [state])
  const here = used === place
  const wrong = here && (state === 'empty' || state === 'incomplete')

  // Before the screen is drawn, so the focus never stays behind on a field that's gone.
  useLayoutEffect(() => {
    if (here && state === 'joined') section.current?.querySelector<HTMLElement>('.joined [tabindex]')?.focus({ preventScroll: true })
    else if (here && state !== 'ready' && state !== 'sending') scrollToMessage(section.current?.querySelector('.msg'))
  }, [here, state])

  if (state === 'joined') {
    const Title = place === 'top' ? 'h2' : 'h3'
    return (
      <section className="join" ref={section} aria-label="Join the waitlist">
        <div className="joined">
          <Check />
          <div>
            <Title tabIndex={-1}>You’re on the waitlist</Title>
            <p>Komichi will email you an invite when the beta is ready for you. You won’t get an email before then.</p>
          </div>
        </div>
      </section>
    )
  }

  const sending = state === 'sending'
  const message = `message-${place}`
  return (
    <section className="join" ref={section} aria-label="Join the waitlist">
      {phone && <p className="mails">Komichi will email you a beta invite, short updates and one special offer.</p>}
      <form
        noValidate
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault()
          const { email, website } = event.currentTarget.elements as unknown as Record<'email' | 'website', HTMLInputElement>
          if (!submit(place, website.value)) email.focus()
        }}
      >
        <input
          ref={fieldRef}
          onFocus={(event) => {
            away.current()
            away.current = keepAboveKeyboard(event.currentTarget, event.currentTarget.form!)
          }}
          className="field"
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          aria-label="Your email"
          placeholder="Your email"
          aria-describedby={message}
          aria-invalid={wrong}
          readOnly={sending}
          value={email}
          onChange={(event) => type(event.target.value)}
        />
        {/* Nobody sees this field. Scripts that fill in every field do, and the endpoint drops what they send. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
        <button className="btn" type="submit" aria-disabled={sending}>
          {sending ? 'Joining…' : phone ? 'Join waitlist' : 'Join the waitlist'}
        </button>
      </form>
      <div className="msg" id={message} role="status">
        {here && state === 'empty' && 'Type your email to join the waitlist.'}
        {here && state === 'incomplete' && 'This email doesn’t look complete. It should look like name@example.com.'}
        {here && state === 'busy' && (
          <>
            <b>You’re not on the waitlist yet</b> Sorry, too many people pressed the button at the same time. Please wait 1&nbsp;minute, then press the button again.
          </>
        )}
        {here && state === 'failed' && (
          <>
            <b>Komichi didn’t get your email address</b> Check your internet, wait a minute, then try again. If it still doesn’t work, write to {SUPPORT}.
          </>
        )}
      </div>
      {!phone && <p className="note">You can’t download the app yet. Komichi will email you a beta invite, short updates about the beta, and news about paid plans.</p>}
    </section>
  )
}
