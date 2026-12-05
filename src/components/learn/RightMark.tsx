import { cn } from '@/lib/utils'

/** Runs this long earn a mention under a right answer. */
export const STREAK_FROM = 3

/**
 * The reward for a right answer: a check that pops in and draws itself, a ring
 * that bursts off it once, then the word and, on a run, how long the run is.
 */
export function RightMark({ streak }: { streak: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <CheckBadge className="size-7" />
      <span className="animate-rise-sm text-base font-extrabold text-correct [animation-delay:60ms]">Right</span>
      {streak >= STREAK_FROM && (
        <span className="animate-rise-sm text-sm font-bold text-muted-foreground [animation-delay:140ms]">{streak} in a row</span>
      )}
    </span>
  )
}

/** The check on its own: pops in, draws its tick, and bursts a ring once. */
export function CheckBadge({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" data-check className={cn('relative grid shrink-0 place-items-center', className)}>
      <span className="absolute inset-0 animate-ring rounded-full bg-correct" />
      <span className="relative grid size-full animate-check-pop place-items-center rounded-full bg-correct text-background">
        <svg viewBox="0 0 24 24" fill="none" className="size-[58%]" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5 9.5 17 19 7.5" pathLength={1} className="animate-check-draw" />
        </svg>
      </span>
    </span>
  )
}
