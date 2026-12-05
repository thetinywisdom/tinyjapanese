import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** How long the old top card stays on screen while it is tossed away; a little longer than its animation. */
const LEAVE_MS = 400

/**
 * Teach cards as a deck: the card on top, and up to two of the cards still to come peeking out
 * underneath. Moving to the next card tosses the top one off to the left and the next rises into place.
 */
export function Deck({ index, total, render }: { index: number; total: number; render: (i: number) => ReactNode }) {
  const [shown, setShown] = useState(index)
  const [leaving, setLeaving] = useState<number | null>(null)
  if (shown !== index) {
    setLeaving(shown)
    setShown(index)
  }
  useEffect(() => {
    if (leaving === null) return
    const t = setTimeout(() => setLeaving(null), LEAVE_MS)
    return () => clearTimeout(t)
  }, [leaving])

  const waiting = total - index - 1
  return (
    <div className="grid pb-4 *:[grid-area:1/1]">
      {[2, 1].map((depth) => (
        <div
          key={depth}
          aria-hidden="true"
          data-peek={depth}
          data-shown={waiting >= depth || undefined}
          className={cn(
            'pointer-events-none origin-bottom rounded-3xl border bg-card transition-opacity duration-200',
            depth === 1 ? 'translate-y-2 scale-x-[0.95]' : 'translate-y-4 scale-x-[0.9]',
            waiting >= depth ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}
      <div key={index} className={cn('relative', leaving !== null && 'animate-deck-in')}>
        {render(index)}
      </div>
      {leaving !== null && (
        <div key={`leaving-${leaving}`} data-leaving aria-hidden="true" inert className="pointer-events-none relative origin-bottom animate-deck-out">
          {render(leaving)}
        </div>
      )}
    </div>
  )
}
