import { Flame } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** What a run of right answers earns: the words grow with the run. */
export function streakCheer(streak: number): string {
  if (streak >= 10) return 'Unstoppable!'
  if (streak >= 7) return 'Great run!'
  if (streak >= 5) return 'On a roll!'
  return 'Nice!'
}

/** Every fifth answer in a row is a milestone, and gets a little more. */
const isMilestone = (streak: number) => streak % 5 === 0

/** Ten ways to say "in a row", to choose from; Practice uses STREAK_STYLE. */
export const STREAK_STYLES = ['pill', 'roll', 'flame', 'sparks', 'wave', 'shine', 'dots', 'pulse', 'sticker', 'combo'] as const
export type StreakStyle = (typeof STREAK_STYLES)[number]
export const STREAK_STYLE: StreakStyle = 'wave'

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
const pill =
  'relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-primary px-3.5 py-1.5 text-sm font-extrabold text-primary-foreground shadow-[0_6px_16px_-8px_var(--primary)]'

function Sparks({ count = 8, delay = 120 }: { count?: number; delay?: number }) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + 0.3
    const far = i % 2 ? 30 : 40
    return (
      <span
        key={i}
        data-fx
        className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full"
        style={
          {
            background: i % 3 ? 'var(--primary)' : '#f2b84b',
            '--sx': `${Math.cos(angle) * (far + 24)}px`,
            '--sy': `${Math.sin(angle) * far}px`,
            animation: `tj-spark 500ms ${EASE} ${delay + (i % 3) * 20}ms both`,
          } as CSSProperties
        }
      />
    )
  })
}

const flame = (style?: CSSProperties, className?: string) => (
  <Flame
    className={cn('size-4 fill-current', className)}
    strokeWidth={2.25}
    style={style ?? { animation: `tj-flame 450ms ${EASE} 120ms both` }}
  />
)

function body(kind: StreakStyle, streak: number): ReactNode {
  const words = (
    <span>
      {streakCheer(streak)} <span className="tabular-nums">{streak}</span> in a row
    </span>
  )
  const springIn = { animation: `tj-streak 300ms ${SPRING} both` }
  switch (kind) {
    case 'pill':
      // The pill springs in and its flame wiggles once; every fifth, sparks fly.
      return (
        <>
          {isMilestone(streak) && <Sparks />}
          <span className={pill} style={springIn}>
            {flame()}
            {words}
          </span>
        </>
      )
    case 'roll':
      // The count rolls over like a counter, from the last run to this one.
      return (
        <span className={pill} style={springIn}>
          {flame()}
          <span>
            {streakCheer(streak)}{' '}
            <span className="relative inline-grid overflow-hidden align-bottom tabular-nums *:[grid-area:1/1]">
              <span style={{ animation: `tj-roll-out 320ms ${EASE} 150ms both` }}>{streak - 1}</span>
              <span style={{ animation: `tj-roll-in 320ms ${EASE} 150ms both` }}>{streak}</span>
            </span>{' '}
            in a row
          </span>
        </span>
      )
    case 'flame':
      // A big flame lands first and settles; the words follow it.
      return (
        <span className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <span className="relative grid size-9 place-items-center rounded-full bg-primary/15">
            {flame({ animation: `tj-flame-grow 420ms ${SPRING} both` }, 'size-5')}
          </span>
          <span style={{ animation: `tj-slide-in 260ms ${EASE} 160ms both` }}>{words}</span>
        </span>
      )
    case 'sparks':
      // Sparks every time, not just on milestones.
      return (
        <>
          <Sparks count={isMilestone(streak) ? 12 : 8} />
          <span className={pill} style={springIn}>
            {flame()}
            {words}
          </span>
        </>
      )
    case 'wave': {
      // The cheer arrives letter by letter in a little wave.
      const cheer = streakCheer(streak)
      return (
        <span className={pill} style={springIn}>
          {flame()}
          <span>
            {[...cheer].map((ch, i) => (
              <span key={i} className="inline-block whitespace-pre" style={{ animation: `tj-wave 380ms ${EASE} ${80 + i * 35}ms both` }}>
                {ch}
              </span>
            ))}{' '}
            <span className="tabular-nums">{streak}</span> in a row
          </span>
        </span>
      )
    }
    case 'shine':
      // Slides in, then a gloss sweeps across, like a new badge catching the light.
      return (
        <span className={pill} style={{ animation: `tj-slide-in 280ms ${EASE} both` }}>
          {flame()}
          {words}
          <span
            data-fx
            className="absolute -inset-[30%] bg-[linear-gradient(105deg,transparent_42%,rgb(255_255_255/0.6)_50%,transparent_58%)]"
            style={{ animation: `tj-master-shine 650ms ${EASE} 260ms both` }}
          />
        </span>
      )
    case 'dots': {
      // Five dots on the way to the next milestone; the newest one pops in.
      const filled = ((streak - 1) % 5) + 1
      return (
        <span className="inline-flex flex-col items-center gap-1.5" style={springIn}>
          <span className="text-sm font-extrabold text-primary">{words}</span>
          <span className="flex gap-1.5">
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={cn('size-2.5 rounded-full', i < filled ? 'bg-primary' : 'bg-primary/20')}
                style={i === filled - 1 ? { animation: `tj-check-pop 320ms ${SPRING} 140ms both` } : undefined}
              />
            ))}
          </span>
        </span>
      )
    }
    case 'pulse':
      // A ring pulses out from the pill once, twice on a milestone.
      return (
        <>
          {[0, ...(isMilestone(streak) ? [1] : [])].map((n) => (
            <span
              key={n}
              data-fx
              className="absolute inset-0 rounded-full border-2 border-primary"
              style={{ animation: `tj-ring 600ms ${EASE} ${150 + n * 200}ms both` }}
            />
          ))}
          <span className={pill} style={springIn}>
            {flame()}
            {words}
          </span>
        </>
      )
    case 'sticker':
      // Slapped on like a sticker: a tilt and a squash, then it rests a little crooked.
      return (
        <span
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-primary bg-card px-3 py-1.5 text-sm font-extrabold text-primary shadow-[0_4px_0_0_var(--primary)]"
          style={{ animation: `tj-sticker 380ms ${SPRING} both`, rotate: '-4deg' }}
        >
          {flame()}
          {words}
        </span>
      )
    case 'combo':
      // A game-style combo: the count lands big, with 連続 ("in a row") beside it.
      return (
        <span className="inline-flex items-baseline gap-2 text-primary">
          <span className="text-[34px] leading-none font-black tabular-nums" style={{ animation: `tj-combo 380ms ${SPRING} both` }}>
            {streak}
          </span>
          <span className="flex flex-col items-start leading-tight" style={{ animation: `tj-slide-in 260ms ${EASE} 180ms both` }}>
            <span lang="ja" className="font-jp text-sm font-bold">
              連続！
            </span>
            <span className="text-[13px] font-extrabold">{streakCheer(streak)}</span>
          </span>
        </span>
      )
  }
}

/**
 * A run of right answers, celebrated. Rare enough per lesson to spend a little delight on, short
 * enough (under half a second) never to hold up Next. Screen readers hear the run from the status line.
 */
export function StreakBadge({ streak, kind = STREAK_STYLE, className }: { streak: number; kind?: StreakStyle; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('relative inline-flex', className)}>
      {body(kind, streak)}
    </span>
  )
}
