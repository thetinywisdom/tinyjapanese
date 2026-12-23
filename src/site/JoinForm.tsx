import { useEffect, useLayoutEffect, useRef, type FormEvent, type KeyboardEvent, type Ref } from 'react'
import { Check } from './Check'
import { enter } from './enter'
import { keepAboveKeyboard } from './keyboard'
import { scrollToMessage } from './scroll'
import type { Place, Signup } from './useSignup'

const SUPPORT = <a href="mailto:support@nobimichi.com">support@nobimichi.com</a>

type Props = { signup: Signup; place: Place; phone: boolean; fieldRef?: Ref<HTMLInputElement> }

const PHONES = [
  ['iphone', 'iPhone'],
  ['android', 'Android'],
] as const

/**
 * The sign-up, in 2 steps at the same place: the email, and then which phone they use. They're on the list after the
 * first. The email form stays under the next ones, unseen, so the page keeps its height.
 */
export function JoinForm({ signup, place, phone, fieldRef }: Props) {
  const { email, state, place: used, type, submit, answer, answeredAt } = signup
  const section = useRef<HTMLElement>(null)
  /** Puts back what keepAboveKeyboard changed while the field has the focus. It does so by itself once the keyboard has gone, also after they've joined. */
  const away = useRef(() => {})
  useEffect(() => () => away.current(), [])
  const here = used === place
  const wrong = here && (state === 'empty' || state === 'incomplete')
  const joined = state === 'joined'
  const done = joined && answer === 'done'
  const doneHere = done && answeredAt === place

  // Before the screen is drawn, so the focus never stays behind on a field that's gone.
  useLayoutEffect(() => {
    if (!here) return
    if (state === 'joined') {
      section.current?.querySelector<HTMLElement>('.ask2')?.focus({ preventScroll: true })
      enter(section.current, 'whichPhone')
    } else if (state !== 'ready' && state !== 'sending') scrollToMessage(section.current?.querySelector('.msg'))
  }, [here, state])
  useLayoutEffect(() => {
    if (!doneHere) return
    section.current?.querySelector<HTMLElement>('.joined')?.focus({ preventScroll: true })
    enter(section.current, 'thanks')
  }, [doneHere])

  const sending = state === 'sending'
  const message = `message-${place}`
  return (
    <section className="join" ref={section} aria-label="Join the waitlist">
      <div className="place">
        <div className="st step1" inert={joined}>
          {phone && <p className="mails">Nobimichi will email you a beta invite, short updates and one special offer.</p>}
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
                <b>Nobimichi didn’t get your email address</b> Check your internet, wait a minute, then try again. If it still doesn’t work, write to {SUPPORT}.
              </>
            )}
          </div>
          {!phone && <p className="note">You can’t download the app yet. Nobimichi will email you a beta invite, short updates about the beta, and news about paid plans.</p>}
        </div>
        {joined && !done && <WhichPhone signup={signup} place={place} />}
        {done && <Thanks signup={signup} place={place} />}
      </div>
    </section>
  )
}

type Step = Pick<Props, 'signup' | 'place'>
/** The last part of the page has its own h2 above the form. */
const Title = ({ place, ...rest }: { place: Place; id?: string; children: string }) => (place === 'top' ? <h2 {...rest} /> : <h3 {...rest} />)

function WhichPhone({ signup: { phone, picked, answer, answeredAt, choose, sendAnswer }, place }: Step) {
  const answers = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLDivElement>(null)
  const none = answeredAt === place && answer === 'none'
  const sending = answer === 'sending'
  const focusOn = (n: number) => answers.current?.querySelectorAll<HTMLElement>('.answer')[n].focus({ preventScroll: true })
  useLayoutEffect(() => {
    if (none) scrollToMessage(note.current)
  }, [none])

  // One stop for the Tab key, and the arrow keys choose: what people expect of a choice of one.
  const stop = Math.max(0, PHONES.findIndex(([id]) => id === phone))
  const arrows = (event: KeyboardEvent, n: number) => {
    if (!/^Arrow/.test(event.key)) return
    event.preventDefault()
    const to = (n + 1) % PHONES.length
    choose(PHONES[to][0])
    if (!sending) focusOn(to)
  }

  return (
    <div className="st step2">
      <div className="ask2" tabIndex={-1}>
        <p>You’re on the waitlist. One last question:</p>
        <Title place={place} id={`which-${place}`}>Which phone do you use?</Title>
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (!sendAnswer(place)) focusOn(0)
        }}
      >
        <div className="answers2" ref={answers} role="radiogroup" aria-labelledby={`which-${place}`} aria-describedby={`which-message-${place}`} aria-disabled={sending}>
          {PHONES.map(([id, name], n) => (
            <button type="button" className="answer short en" role="radio" aria-checked={id === phone} tabIndex={n === stop ? 0 : -1} key={id} onClick={() => choose(id)} onKeyDown={(event) => arrows(event, n)}>
              {name}
              {id === phone && <Check still={!picked} />}
            </button>
          ))}
        </div>
        <button className="btn" type="submit" aria-disabled={sending}>
          {sending ? 'Sending…' : 'Send my answer'}
        </button>
      </form>
      <div className="msg" id={`which-message-${place}`} role="status" ref={note}>
        {none && 'Choose iPhone or Android.'}
      </div>
    </div>
  )
}

function Thanks({ signup: { phone }, place }: Step) {
  return (
    <div className="st">
      <div className="joined" tabIndex={-1}>
        <Check />
        <div>
          <Title place={place}>Thanks for joining</Title>
          <p>
            {phone === 'android'
              ? 'The iPhone app comes first. Nobimichi will email you when there’s an Android version to try. There’s no date for it yet.'
              : 'Nobimichi will email you an invite when the beta is ready for you. You won’t get an email before then.'}
          </p>
        </div>
      </div>
    </div>
  )
}
