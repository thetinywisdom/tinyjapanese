import type { CSSProperties, ReactNode } from 'react'
import { seeded, type Rng } from '@/learn/random'
import { cn } from '@/lib/utils'

/**
 * Ways to mark the end of a lesson, so finishing one feels like a small win and the next one
 * still surprises. Each is decoration only: hidden from screen readers, never in the way of a tap,
 * built from transform and opacity, and gone in a few seconds. With reduced motion only the cheer
 * shows, without moving.
 */
export const CELEBRATIONS = [
  'confetti',
  'confetti-flutter',
  'confetti-pop',
  'confetti-gold',
  'confetti-teal',
  'confetti-curtain',
  'sakura',
  'sakura-breeze',
  'ume',
  'summer-leaves',
  'fireflies',
  'dandelion',
  'momiji',
  'ginkgo',
  'snow',
  'snow-crystals',
  'hop',
  'hop-confetti',
  'hop-sakura',
  'tile-flip',
  'tile-squash',
  'tile-wiggle',
] as const
export type CelebrationKind = (typeof CELEBRATIONS)[number]

const CHEERS = ['Nice work!', 'Well done!', 'Great job!', 'You did it!', 'Brilliant!']

/** Party colours for the confetti: the app's teal, plus a few warm and cool friends. */
const COLORS = ['var(--primary)', '#f2b84b', '#f08a8a', '#7cc4f0', '#b9a3f0', '#8fd6a8']
const GOLD = ['#f2b84b', '#e0a43a', '#f5cf73', '#d9b25a', '#c9912c']
const TEAL = [
  'var(--primary)',
  'color-mix(in oklab, var(--primary), white 35%)',
  'color-mix(in oklab, var(--primary), black 15%)',
  '#8fd6a8',
]
const PINK = ['#f6b7c8', '#f2a3b9', '#ee8fab', '#f9cbd7']

type Vars = CSSProperties & Record<`--${string}`, string>
type Range = readonly [number, number]

/* Shapes, drawn on a 24-unit grid and coloured with currentColor. */

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="block size-full overflow-visible" fill="currentColor">
      {children}
    </svg>
  )
}

const petal = <path d="M12 22C4.5 16 4 8 8.5 3L12 6l3.5-3C20 8 19.5 16 12 22Z" />
const leaf = (
  <>
    <path d="M12 2C5 7 5 16 12 22c7-6 7-15 0-20Z" />
    <path d="M12 5v15" stroke="white" strokeOpacity=".45" strokeWidth="1" fill="none" />
  </>
)
const ume = (
  <>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = ((i * 72 - 90) * Math.PI) / 180
      return <circle key={i} cx={12 + Math.cos(a) * 5} cy={12 + Math.sin(a) * 5} r="4.4" />
    })}
    <circle cx="12" cy="12" r="2.4" fill="#f2c94c" />
  </>
)
/** A maple leaf from its points: (angle, distance from the middle). */
const maplePath = (() => {
  const pts: [number, number][] = [
    [-90, 11],
    [-58, 4.5],
    [-15, 11],
    [15, 5],
    [42, 9],
    [70, 3.5],
    [90, 3],
    [110, 3.5],
    [138, 9],
    [165, 5],
    [-165, 11],
    [-122, 4.5],
  ]
  return (
    pts
      .map(([a, r], i) => {
        const rad = (a * Math.PI) / 180
        return `${i ? 'L' : 'M'}${(12 + Math.cos(rad) * r).toFixed(2)} ${(12 + Math.sin(rad) * r).toFixed(2)}`
      })
      .join('') + 'Z'
  )
})()
const maple = (
  <>
    <path d={maplePath} strokeLinejoin="round" stroke="currentColor" strokeWidth="1" />
    <path d="M12 14v9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </>
)
const ginkgo = (
  <>
    <path d="M12 15C7 14 3 10 2.5 5 6 3 9.5 3.5 12 7c2.5-3.5 6-4 9.5-2-.5 5-4.5 9-9.5 10Z" />
    <path d="M12 14v8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </>
)
const crystal = (
  <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
    {[0, 60, 120].map((r) => (
      <g key={r} transform={`rotate(${r} 12 12)`}>
        <path d="M12 2v20M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
      </g>
    ))}
  </g>
)
const seedHead = (
  <g stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" fill="none">
    <path d="M12 23V11" />
    {[-160, -135, -110, -90, -70, -45, -20].map((a) => {
      const rad = (a * Math.PI) / 180
      return <path key={a} d={`M12 11L${12 + Math.cos(rad) * 8} ${11 + Math.sin(rad) * 8}`} />
    })}
    <circle cx="12" cy="22.5" r="0.9" fill="currentColor" />
  </g>
)

/** A whole-screen layer for things that fall or fly across it. */
function Screen({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">{children}</div>
}

type Piece = {
  node: ReactNode
  color: string
  className?: string
  style?: CSSProperties
}
type Fall = {
  count: number
  shape: (rng: Rng) => Piece
  size: Range
  /** Time to cross the screen, in ms. */
  time: Range
  delay: Range
  /** How far it swings side to side (px), and how long one swing takes (ms). */
  sway: Range
  swing: Range
  /** How far it leans into each swing. */
  tilt?: Range
  /** 'flip' turns over in 3D, like paper or a petal; 'twirl' spins flat; 'none' keeps still. */
  spin: 'flip' | 'twirl' | 'none'
  turn?: Range
  /** A steady wind across the screen (vw over the whole fall). */
  wind?: Range
  /** Rises from the bottom instead of falling. */
  rise?: boolean
  /** Starts each piece a little later the further right it is, like a curtain. */
  sweep?: number
  /** How much of the screen's height it travels (vh). */
  reach?: Range
}

/**
 * Things falling naturally. Each piece is three nested layers, so the motions don't fight: the
 * outside falls at an even speed (light things in the air reach their speed almost at once), the
 * middle swings side to side and leans into each swing like a pendulum, and the inside turns over
 * at its own pace.
 */
function falling(f: Fall, rng: Rng): ReactNode {
  const between = ([a, b]: Range) => a + rng() * (b - a)
  return (
    <Screen>
      {Array.from({ length: f.count }, (_, i) => {
        const x = between([2, 98])
        const time = between(f.time)
        const delay = between(f.delay) + (f.sweep ? (x / 100) * f.sweep : 0)
        const swing = between(f.swing)
        const turn = between(f.turn ?? [1400, 2400])
        const size = between(f.size)
        const piece = f.shape(rng)
        const axis = f.spin === 'flip' ? `${between([-1, 1]).toFixed(2)} 1 ${between([0, 0.4]).toFixed(2)}` : '0 0 1'
        const phase = rng() * swing
        const reverse = rng() < 0.5
        return (
          <span
            key={i}
            data-fx
            className="absolute block"
            style={
              {
                left: `${x}vw`,
                top: f.rise ? '100%' : `-${Math.round(size + 16)}px`,
                '--fall': `${(f.rise ? -1 : 1) * between(f.reach ?? [100, 115])}vh`,
                '--wind': `${f.wind ? between(f.wind) : 0}vw`,
                animation: `tj-fx-drop ${time}ms linear ${delay}ms both`,
              } as Vars
            }
          >
            <span
              className="block"
              style={
                {
                  '--sway': `${between(f.sway)}px`,
                  '--tilt': `${between(f.tilt ?? [8, 20])}deg`,
                  animation: `tj-fx-sway ${swing}ms cubic-bezier(0.37, 0, 0.63, 1) ${delay - phase}ms ${Math.ceil((time + phase) / swing) + 1} alternate both`,
                } as Vars
              }
            >
              <span
                className={cn('block', piece.className)}
                style={
                  {
                    width: size,
                    height: size,
                    color: piece.color,
                    '--axis': axis,
                    animation:
                      f.spin === 'none'
                        ? undefined
                        : `tj-fx-tumble ${turn}ms linear ${delay}ms ${Math.ceil(time / turn) + 1} ${reverse ? 'reverse' : 'normal'} both`,
                    ...piece.style,
                  } as Vars
                }
              >
                {piece.node}
              </span>
            </span>
          </span>
        )
      })}
    </Screen>
  )
}

const oneOf = (rng: Rng, xs: readonly string[]) => xs[Math.floor(rng() * xs.length)]
const paper =
  (colors: readonly string[]) =>
  (rng: Rng): Piece => ({
    node: null,
    color: oneOf(rng, colors),
    className: 'rounded-[2px] bg-current',
    style: { height: 'auto', aspectRatio: rng() < 0.5 ? '1 / 1.6' : '1 / 1' },
  })
const confettiFlutter = (colors: readonly string[], count = 44): Fall => ({
  count,
  shape: paper(colors),
  size: [7, 11],
  time: [2600, 3600],
  delay: [0, 700],
  sway: [10, 30],
  swing: [700, 1100],
  spin: 'flip',
  turn: [500, 900],
})
const sakura = (count: number, extra?: Partial<Fall>): Fall => ({
  count,
  shape: (rng) => ({ node: <Svg>{petal}</Svg>, color: oneOf(rng, PINK) }),
  size: [11, 16],
  time: [4200, 5600],
  delay: [0, 1600],
  sway: [24, 56],
  swing: [1300, 1900],
  tilt: [15, 35],
  spin: 'flip',
  turn: [1600, 2800],
  ...extra,
})
const leaves = (node: ReactNode, colors: readonly string[], extra?: Partial<Fall>): Fall => ({
  count: 20,
  shape: (rng) => ({ node: <Svg>{node}</Svg>, color: oneOf(rng, colors) }),
  size: [16, 23],
  time: [4000, 5300],
  delay: [0, 1400],
  sway: [28, 60],
  swing: [1250, 1750],
  tilt: [25, 45],
  spin: 'flip',
  turn: [1800, 3000],
  ...extra,
})

function particles(kind: CelebrationKind, seed: number): ReactNode {
  const rng = seeded(seed)
  const between = (a: number, b: number) => a + rng() * (b - a)

  switch (kind) {
    case 'confetti':
    case 'hop-confetti': {
      const hop = kind === 'hop-confetti'
      return (
        <>
          {hop && <div data-celebrate="hop" />}
          <Screen>
            {Array.from({ length: hop ? 24 : 36 }, (_, i) => (
              <span
                key={i}
                data-fx
                className="absolute top-0 left-0 rounded-[2px]"
                style={
                  {
                    width: `${between(6, 10)}px`,
                    height: `${between(10, 16)}px`,
                    background: oneOf(rng, COLORS),
                    '--x': `${between(0, 100)}vw`,
                    '--drift': `${between(-60, 60)}px`,
                    '--fall': `${between(55, 95)}vh`,
                    '--r': `${between(-540, 540)}deg`,
                    animation: `tj-fx-fall ${between(1600, 2400)}ms cubic-bezier(0.33, 0, 0.67, 1) ${between(0, 500) + (hop ? 450 : 0)}ms both`,
                  } as Vars
                }
              />
            ))}
          </Screen>
        </>
      )
    }
    case 'confetti-flutter':
      return falling(confettiFlutter(COLORS), rng)
    case 'confetti-gold':
      return falling(confettiFlutter(GOLD, 48), rng)
    case 'confetti-teal':
      return falling(confettiFlutter(TEAL, 48), rng)
    case 'confetti-curtain':
      // A dense sheet of confetti that sweeps across from left to right.
      return falling(
        {
          ...confettiFlutter(COLORS, 80),
          time: [1900, 2400],
          delay: [0, 150],
          sweep: 450,
          sway: [6, 16],
          swing: [500, 800],
        },
        rng,
      )
    case 'confetti-pop':
      // One pop from the top of the card: pieces shoot up, slow at the top, then flutter down.
      return (
        <div className="pointer-events-none absolute top-14 left-1/2">
          {Array.from({ length: 40 }, (_, i) => {
            const angle = between(-Math.PI * 0.9, -Math.PI * 0.1)
            const power = between(110, 220)
            return (
              <span
                key={i}
                data-fx
                className="absolute block"
                style={
                  {
                    '--dx': `${Math.cos(angle) * power * 1.3}px`,
                    '--dy': `${Math.sin(angle) * power}px`,
                    animation: `tj-fx-popup ${between(1700, 2300)}ms linear ${between(80, 180)}ms both`,
                  } as Vars
                }
              >
                <span
                  className="-mt-1 -ml-1 block rounded-[2px]"
                  style={
                    {
                      width: `${between(6, 9)}px`,
                      height: `${between(9, 14)}px`,
                      background: oneOf(rng, COLORS),
                      '--axis': `${between(-1, 1).toFixed(2)} 1 0.2`,
                      animation: `tj-fx-tumble ${between(450, 800)}ms linear 0ms 5 both`,
                    } as Vars
                  }
                />
              </span>
            )
          })}
        </div>
      )
    case 'sakura':
      return falling(sakura(26), rng)
    case 'hop-sakura':
      return (
        <>
          <div data-celebrate="hop" />
          {falling(sakura(16, { delay: [400, 1800] }), rng)}
        </>
      )
    case 'sakura-breeze':
      // A spring gust: petals blow in from the left and drift across as they fall.
      return falling(
        sakura(30, {
          wind: [30, 55],
          time: [3800, 5000],
          delay: [0, 1400],
          sway: [10, 24],
          tilt: [20, 40],
        }),
        rng,
      )
    case 'ume':
      // Whole plum blossoms, turning slowly as they fall.
      return falling(
        {
          count: 18,
          shape: (r) => ({
            node: <Svg>{ume}</Svg>,
            color: oneOf(r, ['#f2a7b7', '#f7c4cf', '#e88aa0', '#f5b3c2']),
          }),
          size: [14, 20],
          time: [4000, 5200],
          delay: [0, 1400],
          sway: [16, 36],
          swing: [1400, 2000],
          spin: 'twirl',
          turn: [2600, 4000],
        },
        rng,
      )
    case 'summer-leaves':
      return falling(leaves(leaf, ['#7dbb6a', '#5fa65a', '#9ccc6e', '#4f9a6b']), rng)
    case 'momiji':
      return falling(leaves(maple, ['#e2563c', '#d9412e', '#ef8a3c', '#c7362b', '#f0a23a']), rng)
    case 'ginkgo':
      return falling(
        leaves(ginkgo, ['#f2c230', '#e8b21c', '#f6d55c', '#dca528'], {
          count: 22,
          turn: [1500, 2600],
        }),
        rng,
      )
    case 'fireflies':
      // A summer evening: small lights drift up from below and blink.
      return falling(
        {
          count: 22,
          shape: (r) => ({
            node: null,
            color: '#e2c534',
            className: 'rounded-full bg-current shadow-[0_0_10px_3px_rgb(226_197_52/0.65)]',
            style: {
              animation: `tj-fx-blink ${Math.round(500 + r() * 400)}ms ease-in-out ${Math.round(r() * 600)}ms 6 alternate both`,
            },
          }),
          size: [5, 8],
          time: [3400, 4400],
          delay: [0, 900],
          sway: [20, 50],
          swing: [1100, 1600],
          tilt: [0, 0],
          spin: 'none',
          rise: true,
          reach: [45, 85],
        },
        rng,
      )
    case 'dandelion':
      // Seeds lifting off and floating up and away on a light wind.
      return falling(
        {
          count: 16,
          shape: () => ({
            node: <Svg>{seedHead}</Svg>,
            color: 'color-mix(in oklab, var(--muted-foreground), transparent 15%)',
          }),
          size: [20, 28],
          time: [4400, 5600],
          delay: [0, 1400],
          sway: [16, 34],
          swing: [1600, 2200],
          tilt: [10, 25],
          spin: 'none',
          wind: [10, 30],
          rise: true,
          reach: [70, 110],
        },
        rng,
      )
    case 'snow':
      // Soft snow, tinted blue so it shows on a white card too.
      return falling(
        {
          count: 44,
          shape: (r) => ({
            node: null,
            color: oneOf(r, ['#b9d5ee', '#a3c6e6', '#cfe2f3']),
            className: 'rounded-full bg-current',
            style: { opacity: 0.7 + r() * 0.3 },
          }),
          size: [4, 10],
          time: [4600, 6000],
          delay: [0, 1800],
          sway: [8, 22],
          swing: [1500, 2300],
          tilt: [0, 0],
          spin: 'none',
        },
        rng,
      )
    case 'snow-crystals':
      return falling(
        {
          count: 20,
          shape: (r) => ({
            node: <Svg>{crystal}</Svg>,
            color: oneOf(r, ['#8fb9e0', '#a8c9ea', '#7aa9d6']),
          }),
          size: [14, 22],
          time: [4800, 6000],
          delay: [0, 1600],
          sway: [12, 28],
          swing: [1700, 2400],
          tilt: [0, 0],
          spin: 'twirl',
          turn: [3500, 5500],
        },
        rng,
      )
    case 'hop':
    case 'tile-flip':
    case 'tile-squash':
    case 'tile-wiggle':
      // The tiles do the moving (see index.css).
      return <div data-celebrate={kind === 'hop' ? 'hop' : kind.slice(5)} />
  }
}

/** The celebration for a lesson: a cheer above the heading and one of the effects. */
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
