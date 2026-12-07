import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** How long a card on its way out stays mounted; a little longer than its animation. */
const LEAVE_MS = 400
/** How many of the cards still to come peek out underneath. */
const PEEKS = 2
/** Where a card sits at each depth: on top, then each one lower and narrower. */
const DEPTH = ['', 'translate-y-2 scale-x-[0.95]', 'translate-y-4 scale-x-[0.9]']

type Dir = 'next' | 'back'
interface Out {
  id: number
  card: number
  dir: Dir
}

/**
 * Teach cards as a deck: the card on top, and up to two of the cards still to come peeking out
 * underneath. Next tosses the top card off to the left, the next rises into place and the cards
 * behind it each move up one place. Back brings the last card back the way it went, while the one
 * on top sinks to where it peeked out.
 *
 * `render` gets `fresh`: true only while a card is on top for the first time, so a card unlocks
 * once, not again when you come back to it, nor on the copy that is tossed away.
 */
export function Deck({
  index,
  total,
  render,
  corner,
}: {
  index: number
  total: number
  render: (i: number, fresh: boolean) => ReactNode
  /** Sits in the top card’s top-right corner and travels with it; the copies tossed away don’t carry it. */
  corner?: ReactNode
}) {
  const [shown, setShown] = useState(index)
  const [dir, setDir] = useState<Dir>('next')
  const [furthest, setFurthest] = useState(index)
  const [fresh, setFresh] = useState(true)
  // Every card still on its way out, so a quick second press doesn’t cut the first one short.
  const [out, setOut] = useState<{ list: Out[]; next: number }>({ list: [], next: 0 })
  if (shown !== index) {
    const d: Dir = index > shown ? 'next' : 'back'
    setOut((o) => ({ list: [...o.list, { id: o.next, card: shown, dir: d }], next: o.next + 1 }))
    setDir(d)
    setFresh(index > furthest)
    setFurthest(Math.max(furthest, index))
    setShown(index)
  }

  const timers = useRef(new Map<number, number>())
  useEffect(() => {
    const map = timers.current
    for (const { id } of out.list) {
      if (map.has(id)) continue
      map.set(
        id,
        window.setTimeout(() => {
          map.delete(id)
          setOut((o) => ({ ...o, list: o.list.filter((x) => x.id !== id) }))
        }, LEAVE_MS),
      )
    }
  }, [out.list])
  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => clearTimeout(t))
  }, [])

  // Keyed by card, so a card moving up a place transitions there instead of being swapped for another.
  const peeks = Array.from({ length: Math.min(PEEKS, total - index - 1) }, (_, d) => ({ card: index + d + 1, depth: d + 1 })).reverse()
  const leaving = (o: Out) => (
    <div
      key={`out-${o.id}`}
      data-leaving={o.dir}
      aria-hidden="true"
      inert
      className={cn(
        'pointer-events-none absolute inset-x-0 top-0 origin-bottom',
        o.dir === 'next' ? 'animate-deck-out' : 'animate-deck-sink',
      )}
    >
      {render(o.card, false)}
    </div>
  )
  const moving = out.list.length > 0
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
      {/* A card sinking back into the deck goes under the one coming back; a tossed card goes over the next. */}
      {out.list.filter((o) => o.dir === 'back').map(leaving)}
      <div
        key={index}
        data-top
        className={cn('relative origin-bottom', moving && (dir === 'next' ? 'animate-deck-in' : 'animate-deck-return'))}
      >
        {render(index, fresh)}
        {corner && <div className="absolute top-2 right-2">{corner}</div>}
      </div>
      {out.list.filter((o) => o.dir === 'next').map(leaving)}
    </div>
  )
}
