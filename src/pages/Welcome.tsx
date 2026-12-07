import { ChevronLeft } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { KANA, WORDMARK } from '@/components/logo-paths'
import { Button } from '@/components/ui/button'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

/**
 * The first visit. The logo's stones flip over to empty ones, and the learner finds their level with the three
 * Find your level tests (kana and kanji, verb forms, grammar), or starts from the first kana.
 */
type State = { k: 'w' } | { k: 'f' }

const SIZE = 96
const DX = 115 // one step to the right…
const DY = 31 // …and up
const T = 72 // top of the first stone in the stage
const K = 34 / SIZE // the stones' size inside the wordmark
const EASE = 'cubic-bezier(.32,.72,0,1)'
/** The wordmark: stones and name centred together in the stage. */
const WM = { left: -149.25, top: 114, nameLeft: -22.75, nameWidth: 172 }
const NAME_HEIGHT = (WM.nameWidth * WORDMARK.height) / WORDMARK.width

const LOGO_FACES = [
  'border-dashed border-muted-foreground text-foreground',
  'bg-learning-fill text-foreground',
  'bg-mastered text-on-mastered shadow-[inset_0_0_0_1px_var(--mastered-edge)]',
]
const DASHED = 'border-dashed border-muted-foreground'

/** The logo's three stones and name; on "find your level" the name fades and the stones grow and turn over. */
function Stones({ state }: { state: State }) {
  const welcome = state.k === 'w'
  const container: CSSProperties = welcome
    ? { transform: `translate(${WM.left + SIZE * K * 0.5}px,${WM.top - K * T}px) scale(${K})`, transition: `transform 520ms ${EASE} 260ms` }
    : { transform: `translate(${-DX}px,22px)`, transition: `transform 560ms ${EASE} 60ms` }
  const dashWidth = welcome ? `${1.5 / K}px` : '1.5px'
  const dashTransition = `border-width 560ms ${EASE} 60ms`
  const face = 'absolute inset-0 flex items-center justify-center rounded-[28%] font-jp font-medium'
  return (
    <div aria-hidden="true" className="absolute top-0 left-1/2 size-0 origin-top-left" style={container}>
      {KANA.map((kana, i) => (
        <div key={i} className="absolute size-24" style={{ left: -SIZE / 2 + DX * i, top: T - DY * i }}>
          <div className="absolute inset-0 [perspective:700px]">
            <div
              className="absolute inset-0 [transform-style:preserve-3d]"
              style={{
                transform: welcome ? 'none' : 'rotateY(180deg)',
                transition: `transform 560ms cubic-bezier(.77,0,.175,1) ${welcome ? 0 : 420 + 120 * i}ms`,
              }}
            >
              <div
                className={cn(face, LOGO_FACES[i], '[backface-visibility:hidden]')}
                style={i === 0 ? { borderWidth: dashWidth, transition: dashTransition } : undefined}
              >
                <svg viewBox={kana.viewBox} className="size-[60%]" fill="currentColor">
                  <path d={kana.d} />
                </svg>
              </div>
              <div
                className={cn(face, DASHED, '[backface-visibility:hidden] [transform:rotateY(180deg)]')}
                style={{ borderWidth: dashWidth, transition: dashTransition }}
              />
            </div>
          </div>
        </div>
      ))}
      {/* The name beside the stones in the wordmark, at the stones' scale undone. */}
      <svg
        viewBox={WORDMARK.viewBox}
        fill="currentColor"
        className="absolute block text-foreground"
        style={{
          left: (WM.nameLeft - (WM.left + SIZE * K * 0.5)) / K,
          top: (WM.top + SIZE * K - NAME_HEIGHT - (WM.top - K * T)) / K,
          width: WM.nameWidth / K,
          height: NAME_HEIGHT / K,
          opacity: welcome ? 1 : 0,
          transition: welcome ? 'opacity 220ms ease-out 500ms' : 'opacity 120ms ease-out',
        }}
      >
        <path d={WORDMARK.d} />
      </svg>
    </div>
  )
}

const bigButton = 'h-13 w-full rounded-full text-base font-bold'
const ghostButton = cn(bigButton, 'text-muted-foreground')
const titleClass = 'text-center text-[32px] leading-10 font-bold tracking-[-0.01em] text-balance'

export default function Welcome() {
  const { update } = useProgress()
  const navigate = useNavigate()
  const location = useLocation()
  // Back from the first test comes back to "First, let's find your level".
  const [state, setState] = useState<State>(() => ((location.state as { step?: string } | null)?.step === 'f' ? { k: 'f' } : { k: 'w' }))
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // Each step's heading takes focus, as a new page's would, so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
  }, [state])

  const go = (next: State) => {
    moved.current = true
    setState(next)
  }
  const beginNew = () => {
    update((p) => ({ ...p, settings: { ...p.settings, startLevel: 'kana', placement: { ...p.settings.placement, kana: 'Kana' } } }))
    navigate('/learn', { replace: true })
  }

  return (
    <main className="tj-stair relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <div className="flex h-14 shrink-0 items-center">
        {state.k === 'f' && (
          <button
            type="button"
            onClick={() => go({ k: 'w' })}
            className="-ml-2 flex h-11 items-center gap-0.5 rounded-full pr-2 text-base font-bold outline-none transition-[scale] duration-150 ease-out focus-visible:ring-[3px] focus-visible:ring-ring active:scale-[0.96]"
          >
            <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
            Back
          </button>
        )}
      </div>
      <div className="flex-1" />
      <div className="h-20 shrink-0" />
      <div className="relative h-[256px] shrink-0">
        <Stones state={state} />
      </div>
      <div className="relative min-h-[196px] shrink-0">
        {/* The welcome's line stays in place and fades as the stones turn over. */}
        <p
          className="absolute inset-x-0 top-0 text-center text-xl text-balance text-muted-foreground"
          aria-hidden={state.k !== 'w'}
          style={{ opacity: state.k === 'w' ? 1 : 0, transition: state.k === 'w' ? 'opacity 220ms ease-out 500ms' : 'opacity 120ms ease-out' }}
        >
          Japanese in tiny lessons, at your own pace
        </p>
        {state.k === 'w' && <h1 className="sr-only">Komichi</h1>}
        {state.k === 'f' && (
          <div className="tj-onb-in flex flex-col gap-2 text-center" style={{ ['--in' as string]: '640ms' }}>
            <h1 ref={heading} tabIndex={-1} className={cn(titleClass, 'outline-none')}>
              First, let’s find your level
            </h1>
            <p className="text-balance text-muted-foreground">Three short tests: kana and kanji, verb forms, then grammar.</p>
          </div>
        )}
      </div>
      <div className="flex-1" />
      <div className="relative flex min-h-[112px] shrink-0 flex-col justify-end gap-2">
        {state.k === 'w' && (
          <Button className={bigButton} onClick={() => go({ k: 'f' })}>
            Get started
          </Button>
        )}
        {state.k === 'f' && (
          <>
            <Button className={cn(bigButton, 'tj-onb-in')} style={{ ['--in' as string]: '720ms' }} onClick={() => navigate('/placement/first')}>
              Start
            </Button>
            <Button variant="ghost" className={cn(ghostButton, 'tj-onb-in')} style={{ ['--in' as string]: '760ms' }} onClick={beginNew}>
              I’m new to Japanese
            </Button>
          </>
        )}
      </div>
    </main>
  )
}
