import { cn } from '@/lib/utils'

/** Runs this long earn a mention with a right answer. */
export const STREAK_FROM = 3

/** The check on its own: pops in, draws its tick, and bursts a ring once. */
export function CheckBadge({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" data-check className={cn('relative grid shrink-0 place-items-center', className)}>
      <span className="absolute inset-0 animate-ring rounded-full bg-mastered" />
      <span className="relative grid size-full animate-check-pop place-items-center rounded-full bg-mastered text-on-mastered">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-[58%]"
          stroke="currentColor"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5 9.5 17 19 7.5" pathLength={1} className="animate-check-draw" />
        </svg>
      </span>
    </span>
  )
}
