import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** How long a tossed card stays mounted; a little longer than its animation. */
const LEAVE_MS = 400
/** How many of the cards still to come peek out underneath. */
const PEEKS = 2
/** Where a card sits at each depth: on top, then each one lower and narrower. */
const DEPTH = ['', 'translate-y-2 scale-x-[0.95]', 'translate-y-4 scale-x-[0.9]']

/**
 * Teach cards as a deck: the card on top, and up to two of the cards still to come peeking out
 * underneath. Moving to the next card tosses the top one off to the left, the next rises into
 * place, and the cards behind it each move up one place.
 */
export function Deck({ index, total, render }: { index: number; total: number; render: (i: number) => ReactNode }) {
  const [shown, setShown] = useState(index)
  // Every card still on its way out, so a quick second Next doesn't cut the first toss short.
  const [leaving, setLeaving] = useState<number[]>([])
  if (shown !== index) {
    setLeaving((l) => [...l, shown])
    setShown(index)
  }
  const timers = useRef(new Map<number, number>())
  useEffect(() => {
    const map = timers.current
    for (const i of leaving) {
      if (map.has(i)) continue
      map.set(
        i,
        window.setTimeout(() => {
          map.delete(i)
          setLeaving((l) => l.filter((x) => x !== i))
        }, LEAVE_MS),
      )
    }
  }, [leaving])
  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => clearTimeout(t))
  }, [])

  // Keyed by card, so a card moving up a place transitions there instead of being swapped for another.
  const peeks = Array.from({ length: Math.min(PEEKS, total - index - 1) }, (_, d) => ({ card: index + d + 1, depth: d + 1 })).reverse()
  return (
    <div className="relative grid pb-4 *:[grid-area:1/1]">
      {peeks.map(({ card, depth }) => (
        <div
          key={card}
          aria-hidden="true"
          data-peek={depth}
          className={cn(
            'pointer-events-none origin-bottom rounded-3xl border bg-card transition-[translate,scale,opacity] duration-280 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0',
            DEPTH[depth],
          )}
        />
      ))}
      <div key={index} className={cn('relative', leaving.length > 0 && 'animate-deck-in')}>
        {render(index)}
      </div>
      {leaving.map((i) => (
        <div
          key={`leaving-${i}`}
          data-leaving
          aria-hidden="true"
          inert
          className="pointer-events-none absolute inset-x-0 top-0 origin-bottom animate-deck-out"
        >
          {render(i)}
        </div>
      ))}
    </div>
  )
}
