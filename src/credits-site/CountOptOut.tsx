import { useRef, useState } from 'react'
import { browserSaysNo, setTurnedOff, turnedOff } from '../landing/count'

const link =
  'inline-flex min-h-11 cursor-pointer items-center rounded-sm px-1 text-base text-muted-foreground underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring'

/**
 * The footer's "Don’t count my visits", as on the landing page: three states (counting, turned off
 * here, or off because the browser sends Global Privacy Control). The choice is kept on this device.
 */
export function CountOptOut() {
  const [state, setState] = useState<'on' | 'off' | 'gpc'>(() => (browserSaysNo() ? 'gpc' : turnedOff() ? 'off' : 'on'))
  const [swapped, setSwapped] = useState(false)
  const next = useRef<HTMLButtonElement>(null)

  const set = (off: boolean) => {
    setTurnedOff(off)
    setState(off ? 'off' : 'on')
    setSwapped(true)
    // The text changes in place; keyboard focus moves to the row's new button.
    setTimeout(() => next.current?.focus({ preventScroll: true }), 0)
  }
  // A 150ms fade on the swap only, never on the first load.
  const fade = swapped ? 'motion-safe:animate-[fcnt5_150ms_ease-out_both]' : ''

  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-1" aria-live="polite">
      {state === 'on' && (
        <button key="on" ref={next} type="button" className={`${link} ${fade}`} onClick={() => set(true)}>
          Don’t count my visits
        </button>
      )}
      {state === 'off' && (
        <>
          <span key="t" className={`pl-1 text-base text-muted-foreground ${fade}`}>Your visits aren’t counted.</span>
          <button key="off" ref={next} type="button" className={`${link} ${fade}`} onClick={() => set(false)}>
            Count them again
          </button>
        </>
      )}
      {state === 'gpc' && (
        <span className="px-1 py-2.5 text-base text-balance text-muted-foreground">Your visits aren’t counted. Your browser asks sites not to.</span>
      )}
    </div>
  )
}
