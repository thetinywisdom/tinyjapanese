/** Runs this long earn a mention under a right answer. */
export const STREAK_FROM = 3

/**
 * The reward for a right answer: a check that pops in and draws itself, a ring
 * that bursts off it once, then the word and, on a run, how long the run is.
 */
export function RightMark({ streak }: { streak: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="relative grid size-7 shrink-0 place-items-center">
        <span className="absolute inset-0 animate-ring rounded-full bg-correct" />
        <span className="relative grid size-full animate-check-pop place-items-center rounded-full bg-correct text-background">
          <svg viewBox="0 0 24 24" fill="none" className="size-4" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5 9.5 17 19 7.5" pathLength={1} className="animate-check-draw" />
          </svg>
        </span>
      </span>
      <span className="animate-rise-sm text-base font-extrabold text-correct [animation-delay:60ms]">Right</span>
      {streak >= STREAK_FROM && (
        <span className="animate-rise-sm text-sm font-bold text-muted-foreground [animation-delay:140ms]">{streak} in a row</span>
      )}
    </span>
  )
}
