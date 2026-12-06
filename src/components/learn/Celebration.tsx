import type { CSSProperties, ReactNode } from 'react'
import { seeded } from '@/learn/random'
import { cn } from '@/lib/utils'

/**
 * Ten ways to mark the end of a lesson, so finishing one feels like a small win and the next one
 * still surprises. Each is decoration only: hidden from screen readers, never in the way of a tap,
 * built from transform and opacity, and gone in about two seconds. With reduced motion only the
 * cheer and the stamp show, without moving.
 */
export const CELEBRATIONS = [
  'confetti',
  'burst',
  'fireworks',
  'sakura',
  'stars',
  'streamers',
  'hop',
  'stamp',
  'ripples',
  'bubbles',
] as const
export type CelebrationKind = (typeof CELEBRATIONS)[number]

const CHEERS = ['Nice work!', 'Well done!', 'Great job!', 'You did it!', 'Brilliant!']

/** Party colours for the confetti: the app's teal, plus a few warm and cool friends. */
const COLORS = ['var(--primary)', '#f2b84b', '#f08a8a', '#7cc4f0', '#b9a3f0', '#8fd6a8']

type Vars = CSSProperties & Record<`--${string}`, string>

function Star({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor">
      <path d="M12 2.5l2.6 6.3 6.9.5-5.3 4.4 1.7 6.7L12 16.8l-5.9 3.6 1.7-6.7-5.3-4.4 6.9-.5z" />
    </svg>
  )
}

/** A whole-screen layer for things that fall or fly across it. */
function Screen({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">{children}</div>
}

function particles(kind: CelebrationKind, seed: number): ReactNode {
  const rng = seeded(seed)
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rng() * xs.length)]
  const between = (a: number, b: number) => a + rng() * (b - a)
  const ease = 'cubic-bezier(0.23, 1, 0.32, 1)'

  switch (kind) {
    case 'confetti':
      return (
        <Screen>
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              data-fx
              className="absolute top-0 left-0 rounded-[2px]"
              style={
                {
                  width: `${between(6, 10)}px`,
                  height: `${between(10, 16)}px`,
                  background: pick(COLORS),
                  '--x': `${between(0, 100)}vw`,
                  '--drift': `${between(-60, 60)}px`,
                  '--fall': `${between(55, 95)}vh`,
                  '--r': `${between(-540, 540)}deg`,
                  animation: `tj-fx-fall ${between(1600, 2400)}ms cubic-bezier(0.33, 0, 0.67, 1) ${between(0, 500)}ms both`,
                } as Vars
              }
            />
          ))}
        </Screen>
      )
    case 'sakura':
      return (
        <Screen>
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              data-fx
              className="absolute top-0 left-0 rounded-[70%_0_70%_0]"
              style={
                {
                  width: `${between(10, 15)}px`,
                  height: `${between(8, 12)}px`,
                  background: pick(['#f6b7c8', '#f9cfda', '#f2a3b9']),
                  '--x': `${between(0, 100)}vw`,
                  '--fall': `${between(60, 95)}vh`,
                  '--r': `${between(-200, 200)}deg`,
                  animation: `tj-fx-petal ${between(2400, 3200)}ms cubic-bezier(0.45, 0, 0.55, 1) ${between(0, 700)}ms both`,
                } as Vars
              }
            />
          ))}
        </Screen>
      )
    case 'streamers':
      // Two party poppers, one in each bottom corner, shooting up and in.
      return (
        <Screen>
          {Array.from({ length: 36 }, (_, i) => {
            const left = i % 2 === 0
            return (
              <span
                key={i}
                data-fx
                className={cn('absolute bottom-0 rounded-[2px]', left ? 'left-0' : 'right-0')}
                style={
                  {
                    width: `${between(5, 8)}px`,
                    height: `${between(12, 18)}px`,
                    background: pick(COLORS),
                    '--dx': `${(left ? 1 : -1) * between(12, 45)}vw`,
                    '--dy': `${-between(45, 80)}vh`,
                    '--r': `${between(-720, 720)}deg`,
                    animation: `tj-fx-cannon ${between(1500, 2100)}ms ${ease} ${between(0, 200)}ms both`,
                  } as Vars
                }
              />
            )
          })}
        </Screen>
      )
    case 'bubbles':
      return (
        <Screen>
          {Array.from({ length: 18 }, (_, i) => {
            const size = between(8, 22)
            return (
              <span
                key={i}
                data-fx
                className="absolute top-full left-0 rounded-full border-2 bg-primary/10"
                style={
                  {
                    width: `${size}px`,
                    height: `${size}px`,
                    borderColor: pick(COLORS),
                    '--x': `${between(5, 95)}vw`,
                    '--drift': `${between(-40, 40)}px`,
                    '--fall': `${-between(60, 100)}vh`,
                    '--r': '0deg',
                    animation: `tj-fx-fall ${between(1800, 2600)}ms cubic-bezier(0.33, 0, 0.67, 1) ${between(0, 600)}ms both`,
                  } as Vars
                }
              />
            )
          })}
        </Screen>
      )
    case 'burst':
      // One pop from the top of the card: pieces fly out in a ring.
      return (
        <div className="pointer-events-none absolute top-16 left-1/2">
          {Array.from({ length: 22 }, (_, i) => {
            const angle = (i / 22) * Math.PI * 2 + between(-0.1, 0.1)
            const far = between(90, 160)
            return (
              <span
                key={i}
                data-fx
                className={cn('absolute -mt-1 -ml-1', i % 3 ? 'size-2 rounded-full' : 'h-3 w-1.5 rounded-[2px]')}
                style={
                  {
                    background: pick(COLORS),
                    '--dx': `${Math.cos(angle) * far}px`,
                    '--dy': `${Math.sin(angle) * far * 0.8}px`,
                    '--r': `${between(-180, 180)}deg`,
                    animation: `tj-fx-burst ${between(700, 1000)}ms ${ease} 120ms both`,
                  } as Vars
                }
              />
            )
          })}
        </div>
      )
    case 'fireworks':
      // Three small fireworks over the card, one after another.
      return (
        <div className="pointer-events-none absolute inset-0">
          {[
            { x: '18%', y: '22%', at: 100, color: COLORS[1] },
            { x: '82%', y: '30%', at: 380, color: COLORS[0] },
            { x: '50%', y: '8%', at: 660, color: COLORS[2] },
          ].map((f, n) => (
            <div key={n} className="absolute" style={{ left: f.x, top: f.y }}>
              {Array.from({ length: 12 }, (_, i) => {
                const angle = (i / 12) * Math.PI * 2
                return (
                  <span
                    key={i}
                    data-fx
                    className="absolute -mt-[3px] -ml-[3px] size-1.5 rounded-full"
                    style={
                      {
                        background: f.color,
                        '--dx': `${Math.cos(angle) * 46}px`,
                        '--dy': `${Math.sin(angle) * 46}px`,
                        '--r': '0deg',
                        animation: `tj-fx-burst 800ms ${ease} ${f.at}ms both`,
                      } as Vars
                    }
                  />
                )
              })}
            </div>
          ))}
        </div>
      )
    case 'stars':
      // Stars twinkle around the heading, one after another.
      return (
        <div className="pointer-events-none absolute inset-0">
          {[
            [8, 12, 22],
            [88, 8, 18],
            [16, 46, 14],
            [92, 40, 24],
            [4, 78, 16],
            [80, 72, 14],
            [50, -4, 16],
          ].map(([x, y, size], i) => (
            <Star
              key={i}
              className="absolute text-[#f2b84b]"
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: size,
                  height: size,
                  animation: `tj-fx-twinkle 900ms ${ease} ${100 + i * 110}ms both`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )
    case 'hop':
      // The tiles do the moving (see index.css); a few small stars join them.
      return (
        <div data-celebrate="hop" className="pointer-events-none absolute inset-0">
          {[
            [12, 30],
            [86, 26],
            [50, 4],
          ].map(([x, y], i) => (
            <Star
              key={i}
              className="absolute size-3.5 text-primary"
              style={{ left: `${x}%`, top: `${y}%`, animation: `tj-fx-twinkle 800ms ${ease} ${450 + i * 120}ms both` }}
            />
          ))}
        </div>
      )
    case 'stamp':
      // A teacher's hanko: よくできました, "very well done", stamped on the corner of the card.
      return (
        <div
          data-fx-keep
          className="pointer-events-none absolute -top-4 -right-1 grid size-[84px] place-items-center rounded-full border-[3px] border-[#d9534f] bg-card/85 font-jp text-[12px] leading-[1.2] font-bold whitespace-nowrap text-[#d9534f] shadow-sm"
          style={{ animation: `tj-fx-stamp 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 250ms both`, rotate: '-12deg' }}
          lang="ja"
        >
          <span className="text-center">
            よく
            <br />
            できました
          </span>
        </div>
      )
    case 'ripples':
      return (
        <div className="pointer-events-none absolute top-[45%] left-1/2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              data-fx
              className="absolute -mt-16 -ml-16 size-32 rounded-full border-2 border-primary"
              style={{ animation: `tj-fx-ring 1100ms ${ease} ${150 + i * 220}ms both` }}
            />
          ))}
          <span
            data-fx
            className="absolute -mt-24 -ml-24 size-48 rounded-full bg-primary/15 blur-xl"
            style={{ animation: `tj-fx-glow 1200ms ${ease} 100ms both` }}
          />
        </div>
      )
  }
}

/** The celebration for a lesson: a cheer above the heading and one of the ten effects. */
export function Celebration({ kind, seed = 1 }: { kind: CelebrationKind; seed?: number }) {
  return (
    <>
      <p className="animate-streak text-sm font-extrabold text-primary">{CHEERS[CELEBRATIONS.indexOf(kind) % CHEERS.length]}</p>
      <div aria-hidden="true" className="contents">
        {particles(kind, seed)}
      </div>
    </>
  )
}

/** Picks a celebration for a lesson, so they take turns rather than repeat. */
export function celebrationFor(seed: number): CelebrationKind {
  return CELEBRATIONS[Math.abs(Math.floor(seed)) % CELEBRATIONS.length]
}
