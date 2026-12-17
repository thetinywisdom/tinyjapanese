import { useCallback, useEffect, useRef, useState, type CSSProperties, type Ref } from 'react'
import { FEATURES, type Feature } from './featureList'
import { plain } from './furigana'
import { Japanese } from './Japanese'
import { Logo } from './Logo'
import { jumpToPart } from './scroll'

/** How long the page doesn't stop on parts after a tap on a name. */
const JUMP_TAKES = 400

/**
 * What's in the app: nine features, and one phone that shows them. The words and the phone stand still while the page
 * scrolls over nine empty steps, each as tall as the window, and the step in view says which feature shows.
 */
export function Features({ phone, joined, onJoin, sectionRef }: { phone: boolean; joined: boolean; onJoin: () => void; sectionRef?: Ref<HTMLElement> }) {
  const [at, setAt] = useState(0)
  const steps = useRef<HTMLDivElement>(null)
  const jumping = useRef(false)
  const landed = useRef<() => void>(undefined)

  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      if (jumping.current) return
      const passed = [...steps.current!.children].filter((step) => step.getBoundingClientRect().top < innerHeight * 0.55)
      setAt(Math.max(0, passed.length - 1))
    }
    const soon = () => void (frame ||= requestAnimationFrame(look))
    addEventListener('scroll', soon, { passive: true })
    addEventListener('resize', soon)
    return () => {
      removeEventListener('scroll', soon)
      removeEventListener('resize', soon)
      cancelAnimationFrame(frame)
      landed.current?.()
    }
  }, [])

  /**
   * A tap on a name goes straight there: the ones on the way don't flash by. It goes at once, as the words and the phone
   * stand still anyway. The page stops on parts (scroll-snap-type in layout.css), and Safari would often take it back to
   * the part it came from, so that's off for a moment.
   */
  function show(n: number) {
    landed.current?.()
    jumping.current = true
    const page = document.documentElement.style
    page.scrollSnapType = 'none'
    const done = () => {
      jumping.current = false
      page.scrollSnapType = ''
      clearTimeout(timer)
    }
    const timer = setTimeout(done, JUMP_TAKES)
    landed.current = done
    setAt(n)
    jumpToPart(steps.current!.children[n])
  }

  const place = (n: number) => (n === at ? 'on' : n < at ? 'was' : 'will')
  /** In a window too low for the phone to stand still, the features follow each other: see the end of layout.css. */
  const row = (n: number) => ({ '--i': n + 1 }) as CSSProperties
  return (
    <section className="features" ref={sectionRef} tabIndex={-1} aria-label="What’s in the app">
      <div className="show sky night">
        <div className="side">
          {!phone && <Logo />}
          <div className="names">
            <h2>What’s in the app</h2>
            <Names at={at} phone={phone} onPick={show} />
          </div>
          {!phone && !joined && (
            <button type="button" className="btn" onClick={onJoin}>
              Join the waitlist
            </button>
          )}
        </div>
        {/* All nine stay in the page, so a screen reader can read them one after the other. */}
        <div className="swaps">
          {FEATURES.map((feature, n) => (
            <div className={`say ${place(n)}`} key={feature.name} data-name={feature.name} style={row(n)}>
              <Tiles feature={feature} />
              <h3>
                {feature.title}
                {feature.together && (
                  <>
                    {' '}
                    <span className="nb">{feature.together}</span>
                  </>
                )}
              </h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
        <div className="belt">
          <div className="phone screens">
            {FEATURES.map(({ name, screen, alt }, n) => (
              <img className={place(n)} style={row(n)} key={name} src={screen} alt={alt} width={375} height={812} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </div>
      <div className="steps" ref={steps} aria-hidden="true">
        {FEATURES.map(({ name }) => (
          <div data-step key={name} />
        ))}
      </div>
    </section>
  )
}

/** A list beside the words, or one line of names on a phone. There the current name moves to the middle. */
function Names({ at, phone, onPick }: { at: number; phone: boolean; onPick: (n: number) => void }) {
  const nav = useRef<HTMLElement>(null)
  const first = useRef(true)
  /** On a phone the names are one long line: bring this one to the middle, clear of the faded edges. */
  const centre = useCallback((name: HTMLElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) => {
    const line = nav.current!
    if (phone) line.scrollTo?.({ left: name.offsetLeft + name.offsetWidth / 2 - line.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' })
  }, [phone])
  useEffect(() => {
    centre(nav.current!.querySelectorAll('li')[at], first.current || undefined)
    first.current = false
  }, [at, centre])
  return (
    <nav className="toc" ref={nav} onFocus={(e) => centre(e.target.closest('li')!)} aria-label="What’s in the app" style={{ '--n': at } as CSSProperties}>
      <ol>
        {FEATURES.map(({ name }, n) => (
          <li key={name}>
            <button type="button" aria-current={n === at} onClick={() => onPick(n)}>
              {name}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The feature's own tiles, as on the app's Progress page. Only drawn: the words say it. */
function Tiles({ feature: { tiles } }: { feature: Feature }) {
  return (
    <span className="marks" aria-hidden="true">
      {tiles.map(({ text, state }) => {
        const letters = plain(text)
        // きゃ is one kana, so it stays square, as in the app.
        const shape = /^.[ゃゅょャュョ]$/.test(letters) ? 'pair ' : [...letters].length > 1 ? 'w ' : ''
        const tile = (
          <span className={`pt ${shape}${state === 'g' ? 'm' : state}`} key={letters}>
            <Japanese parts={text} />
          </span>
        )
        return state === 'g' ? (
          <span className="goldst" key={letters}>
            {tile}
          </span>
        ) : (
          tile
        )
      })}
    </span>
  )
}
