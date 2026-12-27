import { useLayoutEffect, useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { Features } from './Features'
import { LEARN } from './featureList'
import { fitReadings, fitTiles } from './fitReadings'
import { JoinForm } from './JoinForm'
import { LevelCheck } from './LevelCheck'
import { Logo } from './Logo'
import { FIRST, next } from './rules'
import { scrollToField, scrollToPart } from './scroll'
import { useBarColours } from './useBarColours'
import { useIsPhone } from './useIsPhone'
import { useSignup } from './useSignup'

function fit(page: HTMLElement | null) {
  if (!page) return
  fitReadings(page)
  fitTiles(page)
}

/** A button at the lower edge of a part, to the next one. */
function Cue({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="cue" onClick={onClick}>
      {children}
      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9.5l6 6 6-6" />
      </svg>
    </button>
  )
}

/** "Try the level check", with an arrow that draws itself to the phone beside it. The motion is in layout.css. */
function TryArrow({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="try" onClick={onClick}>
      <svg viewBox="0 0 176 145" aria-hidden="true">
        <g>
          <path className="ln" pathLength={1} d="M171 46 C142 28 104 30 94 56 C86 80 112 92 120 70 C126 48 92 44 64 58 C38 71 16 90 3 112" />
          <path className="hd" pathLength={1} d="M3 112 L26.6 101.0" />
          <path className="hd" pathLength={1} d="M3 112 L1.3 86.1" />
        </g>
      </svg>
      <span>Try the level check</span>
    </button>
  )
}

/**
 * The first page, in parts that are each as tall as the window. On a computer: the sign-up with the level check beside
 * it, what's in the app, and the sign-up again. On a phone the level check is a part of its own, at its first question
 * from the start.
 */
export function Home() {
  const phone = useIsPhone()
  const signup = useSignup()
  const joined = signup.state === 'joined'
  const [check, go] = useReducer(next, FIRST)
  const [started, setStarted] = useState(false)

  const page = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLElement>(null)
  const level = useRef<HTMLElement>(null)
  const features = useRef<HTMLElement>(null)
  const end = useRef<HTMLElement>(null)
  const topField = useRef<HTMLInputElement>(null)
  const endField = useRef<HTMLInputElement>(null)

  useBarColours(features)
  useLayoutEffect(() => fit(page.current))
  useEffect(() => {
    const again = () => fit(page.current)
    addEventListener('resize', again)
    document.fonts?.ready.then(again)
    return () => removeEventListener('resize', again)
  }, [])

  const goTo = (part: HTMLElement | null) => {
    scrollToPart(part)
    part?.focus({ preventScroll: true })
  }
  const goJoin = (part: HTMLElement | null, field: HTMLInputElement | null) => {
    scrollToField(part, field)
    field?.focus({ preventScroll: true })
  }
  // A phone starts at the first question, and turned sideways it can be wide enough for the other layout.
  const waiting = !phone && !started && check === FIRST
  const toFeatures = <Cue onClick={() => goTo(features.current)}>What’s in the app</Cue>
  const levelCheck = (
    <LevelCheck
      check={check}
      go={go}
      sectionRef={level}
      onStart={waiting ? () => setStarted(true) : undefined}
      start={
        !waiting ? null : (
          <div className="ask1">
            <h2 className="qt">Find your level</h2>
            <p className="q">Do you want to know how much Japanese you can read?</p>
            <p className="get">In 3 short steps, you’ll see your level, such as “about N4”.</p>
            <div className="two">
              <button type="button" className="btn" onClick={() => setStarted(true)}>
                Find my level
              </button>
            </div>
          </div>
        )
      }
      join={joined ? undefined : { words: phone ? 'Join waitlist' : 'Join the waitlist', go: () => goJoin(top.current, topField.current) }}
    />
  )

  return (
    <div className="page" ref={page}>
      <div className="bar low" />
      <div className="bar dark" />
      <div className="bar dark low" />
      <header className="brandbar">
        <Logo />
      </header>
      <main>
        <section className="first" ref={top} aria-label="Nobimichi">
          <div className="words">
            <h1><span className="nb">Japanese is hard.</span> <span className="nb">This makes it easier.</span></h1>
            {/* Phone screens under 560 px high show only the start, so the sign-up and the notice of the new name fit (layout.css). */}
            <p className="what">An iOS and Android app<span className="rest"> for learning Japanese</span></p>
            <JoinForm signup={signup} place="top" phone={phone} fieldRef={topField} />
            {/* For the first weeks after the rename. To take it away: this and its block at the end of layout.css. */}
            <p className="renamed"><b>Komichi is now Nobimichi.</b> If you joined the waitlist, you’re still on it.<span className="nm">The name Nobimichi (<span lang="ja">のびみち</span>) is made from two Japanese words: <span lang="ja">のび</span> (nobi), growth, and <span lang="ja">みち</span> (michi), path.</span></p>
          </div>
          {phone ? <Cue onClick={() => goTo(level.current)}>Find your level</Cue> : levelCheck}
          {waiting && <TryArrow onClick={() => setStarted(true)} />}
          {!phone && toFeatures}
        </section>
        {phone && (
          <div className="second">
            {levelCheck}
            {toFeatures}
          </div>
        )}
        <Features phone={phone} joined={joined} sectionRef={features} onJoin={() => goJoin(end.current, endField.current)} />
        <section className="last" ref={end} aria-labelledby="beta">
          <Logo />
          <div className="bottom">
            <h2 id="beta">Get an invite to the Nobimichi beta</h2>
            <p className="sub">{phone ? 'It’s free. On iPhone, it needs iOS\u00a018 or\u00a0later.' : 'The beta is free. On iPhone, it needs iOS\u00a018 or\u00a0later.'}</p>
            <JoinForm signup={signup} place="end" phone={phone} fieldRef={endField} />
          </div>
          {!phone && (
            <div className="phone">
              <img src={LEARN} alt="" width={375} height={812} loading="lazy" decoding="async" />
            </div>
          )}
        </section>
      </main>
      <footer className="foots">
        <a href="/privacy/">Privacy</a>
        <a href="/terms/">Terms of use</a>
        <a href="/support/">Support</a>
        <a href="/credits/">Credits</a>
      </footer>
    </div>
  )
}
