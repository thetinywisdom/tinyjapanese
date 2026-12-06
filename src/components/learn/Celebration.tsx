import type { CSSProperties, ReactNode } from 'react'
import { seeded, type Rng } from '@/learn/random'
import { cn } from '@/lib/utils'

/**
 * Ways to mark the end of a lesson, so finishing one feels like a small win. The default is the
 * learned tiles hopping under fluttering confetti; every other lesson something from the season
 * falls instead. Each is decoration only: hidden from screen readers, never in the way of a tap,
 * built from transform and opacity, and gone in a few seconds. With reduced motion only the cheer
 * shows, without moving.
 */
export const CELEBRATIONS = ['hop-flutter', 'sakura', 'dandelion', 'summer-leaves', 'momiji', 'ginkgo', 'snow'] as const
export type CelebrationKind = (typeof CELEBRATIONS)[number]

export const DEFAULT_CELEBRATION: CelebrationKind = 'hop-flutter'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

/** What falls in each season. */
export const SEASONAL: Record<Season, CelebrationKind[]> = {
  spring: ['sakura', 'dandelion'],
  summer: ['summer-leaves'],
  autumn: ['momiji', 'ginkgo'],
  winter: ['snow'],
}

/** The season in Japan for a date: spring is March to May, and so on. */
export function seasonOf(date: Date): Season {
  const m = date.getMonth()
  if (m >= 2 && m <= 4) return 'spring'
  if (m >= 5 && m <= 7) return 'summer'
  if (m >= 8 && m <= 10) return 'autumn'
  return 'winter'
}

/**
 * Picks a celebration for a lesson: the default and the season's falls take turns, so lesson
 * after lesson alternates between them.
 */
export function celebrationFor(seed: number, date = new Date()): CelebrationKind {
  const n = Math.abs(Math.floor(seed))
  if (n % 2 === 0) return DEFAULT_CELEBRATION
  const falls = SEASONAL[seasonOf(date)]
  return falls[Math.floor(n / 2) % falls.length]
}

const CHEERS = ['Nice work!', 'Well done!', 'Great job!', 'You did it!', 'Brilliant!']

/** Party colours for the confetti: the app's teal, plus a few warm and cool friends. */
const COLORS = ['var(--mastered)', '#f2b84b', '#f08a8a', '#7cc4f0', '#b9a3f0', '#8fd6a8']
const PINK = ['#f6b7c8', '#f2a3b9', '#ee8fab', '#f9cbd7']
const GOLD = ['#f2c230', '#e8b21c', '#f6d55c', '#dca528']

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
const pointsPath = (pts: [number, number][], close = true) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('') + (close ? 'Z' : '')
/** A maple leaf from its points: (angle, distance from the middle). */
const maplePath = pointsPath(
  (
    [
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
    ] as [number, number][]
  ).map(([a, r]) => [12 + Math.cos((a * Math.PI) / 180) * r, 12 + Math.sin((a * Math.PI) / 180) * r]),
)
const maple = (
  <>
    <path d={maplePath} strokeLinejoin="round" stroke="currentColor" strokeWidth="1" />
    <path d="M12 14v9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </>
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

/* Ginkgo: a fan on a long stalk. The blade spreads from one point, its veins fan out with it
   (there is no middle vein), and its outer edge is wavy, often split by a notch in the middle. */

type Fan = {
  /** How wide the fan opens, in degrees. */
  span: number
  /** Its length from the stalk to the edge. */
  r: number
  /** How deep the middle notch is, and how narrow (smaller is narrower). */
  notch?: number
  notchWidth?: number
  /** Ripples along the outer edge: how many, and how deep. */
  waves?: number
  wave?: number
  /** Where the blade meets the stalk. */
  baseY?: number
}

function fanPoint(f: Fan, t: number): [number, number] {
  // t runs 0 to 1 across the outer edge, left to right.
  const by = f.baseY ?? 15
  const a = ((-90 - f.span / 2 + t * f.span) * Math.PI) / 180
  const c = t - 0.5
  const notch = (f.notch ?? 0) * Math.exp(-(c * c) / (2 * (f.notchWidth ?? 0.04) ** 2))
  const wave = (f.wave ?? 0) * Math.sin(t * Math.PI * 2 * (f.waves ?? 0))
  // The edge is rounder at the shoulders and fuller in the middle, like a real leaf.
  const r = f.r * (0.82 + 0.18 * Math.sin(t * Math.PI)) - notch + wave
  return [12 + Math.cos(a) * r, by + Math.sin(a) * r]
}

function fanPath(f: Fan): string {
  const by = f.baseY ?? 15
  const edge = Array.from({ length: 61 }, (_, i) => fanPoint(f, i / 60))
  const [lx, ly] = edge[0]
  const [rx, ry] = edge[60]
  // The sides curve in a little on their way up from the stalk.
  const side = (x: number, y: number) => `${(12 + (x - 12) * 0.35).toFixed(2)} ${(by + (y - by) * 0.7).toFixed(2)}`
  return (
    `M12 ${by}Q${side(lx, ly)} ${lx.toFixed(2)} ${ly.toFixed(2)}` +
    edge
      .slice(1)
      .map(([x, y]) => `L${x.toFixed(2)} ${y.toFixed(2)}`)
      .join('') +
    `Q${side(rx, ry)} 12 ${by}Z`
  )
}

function fanVeins(f: Fan, count: number): string {
  const by = f.baseY ?? 15
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    const [x, y] = fanPoint(f, t)
    const at = (k: number) => `${(12 + (x - 12) * k).toFixed(2)} ${(by + (y - by) * k).toFixed(2)}`
    // Veins start a little up the blade, so they don't crowd together at the stalk.
    return `M${at(0.18)}L${at(0.9)}`
  }).join('')
}

function Stalk({ f, width = 1.3 }: { f: Fan; width?: number }) {
  const by = f.baseY ?? 15
  return (
    <path d={`M12 ${by}Q12.6 ${(by + 23) / 2} 11.4 23.2`} stroke="currentColor" strokeWidth={width} strokeLinecap="round" fill="none" />
  )
}

function ginkgoLeaf(f: Fan, look: { veins?: number; veinColor?: string; outline?: boolean; edge?: string; fill?: string } = {}) {
  return (
    <>
      <Stalk f={f} />
      <path
        d={fanPath(f)}
        fill={look.outline ? 'none' : (look.fill ?? 'currentColor')}
        stroke={look.edge ?? (look.outline ? 'currentColor' : 'none')}
        strokeWidth={look.outline ? 1.3 : 0.8}
        strokeLinejoin="round"
      />
      {look.veins ? (
        <path
          d={fanVeins(f, look.veins)}
          stroke={look.veinColor ?? 'white'}
          strokeOpacity={look.veinColor ? 0.8 : 0.35}
          strokeWidth="0.5"
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
    </>
  )
}

const classic: Fan = { span: 132, r: 11, notch: 3.2, notchWidth: 0.035, waves: 5, wave: 0.35 }

/** Ten drawings of a ginkgo leaf, to choose from. */
export const GINKGO_STYLES: { name: string; node: ReactNode }[] = [
  { name: 'Classic', node: ginkgoLeaf(classic, { veins: 14 }) },
  { name: 'Two lobes', node: ginkgoLeaf({ ...classic, notch: 6.5, notchWidth: 0.05 }, { veins: 14 }) },
  { name: 'Wide fan', node: ginkgoLeaf({ span: 178, r: 10, waves: 7, wave: 0.3, baseY: 16 }, { veins: 16 }) },
  {
    name: 'Fine veins',
    node: ginkgoLeaf(classic, { veins: 22, veinColor: '#a77a0c' }),
  },
  {
    name: 'Turning',
    node: (
      <>
        <defs>
          <linearGradient id="tj-ginkgo-turn" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#9cbf4a" />
            <stop offset="0.55" stopColor="#e3c43a" />
            <stop offset="1" stopColor="#f2c230" />
          </linearGradient>
        </defs>
        {ginkgoLeaf(classic, { veins: 14, fill: 'url(#tj-ginkgo-turn)' })}
      </>
    ),
  },
  { name: 'Golden edge', node: ginkgoLeaf(classic, { veins: 14, edge: '#b07a12' }) },
  { name: 'Ruffled', node: ginkgoLeaf({ span: 160, r: 10.8, notch: 2.4, notchWidth: 0.03, waves: 11, wave: 0.7 }, { veins: 16 }) },
  { name: 'Line drawing', node: ginkgoLeaf(classic, { outline: true, veins: 9, veinColor: 'currentColor' }) },
  { name: 'Tall', node: ginkgoLeaf({ span: 105, r: 12.5, notch: 2.5, notchWidth: 0.05, waves: 3, wave: 0.4, baseY: 16.5 }, { veins: 11 }) },
  { name: 'Scalloped', node: ginkgoLeaf({ span: 150, r: 10.8, notch: 4, notchWidth: 0.03, waves: 3, wave: 1.1 }, { veins: 14 }) },
]
/** The ginkgo drawings that lessons mix, so the falling leaves look naturally different. */
export const GINKGO_MIX = [0, 1, 2, 8, 9]
/** One ginkgo drawing by its index, or the lessons' mix. */
export type GinkgoChoice = number | 'mix'

/** A whole-screen layer for things that fall or fly across it. */
function Screen({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">{children}</div>
}

type Piece = { node: ReactNode; color: string; className?: string; style?: CSSProperties }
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
        const delay = between(f.delay)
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

function particles(kind: CelebrationKind, seed: number, ginkgo: GinkgoChoice): ReactNode {
  const rng = seeded(seed)
  switch (kind) {
    case 'hop-flutter':
      // The learned tiles hop once in a wave (see index.css) as paper confetti flutters down.
      return (
        <>
          <div data-celebrate="hop" />
          {falling(
            {
              count: 40,
              shape: (r) => ({
                node: null,
                color: oneOf(r, COLORS),
                className: 'rounded-[2px] bg-current',
                style: { height: 'auto', aspectRatio: r() < 0.5 ? '1 / 1.6' : '1 / 1' },
              }),
              size: [7, 11],
              time: [2600, 3600],
              delay: [250, 950],
              sway: [10, 30],
              swing: [700, 1100],
              spin: 'flip',
              turn: [500, 900],
            },
            rng,
          )}
        </>
      )
    case 'sakura':
      return falling(
        {
          count: 26,
          shape: (r) => ({ node: <Svg>{petal}</Svg>, color: oneOf(r, PINK) }),
          size: [11, 16],
          time: [4200, 5600],
          delay: [0, 1600],
          sway: [24, 56],
          swing: [1300, 1900],
          tilt: [15, 35],
          spin: 'flip',
          turn: [1600, 2800],
        },
        rng,
      )
    case 'summer-leaves':
      return falling(leaves(leaf, ['#7dbb6a', '#5fa65a', '#9ccc6e', '#4f9a6b']), rng)
    case 'momiji':
      return falling(leaves(maple, ['#e2563c', '#d9412e', '#ef8a3c', '#c7362b', '#f0a23a']), rng)
    case 'ginkgo': {
      const styles = ginkgo === 'mix' ? GINKGO_MIX : [ginkgo]
      return falling(
        leaves(null, GOLD, {
          count: 22,
          size: [18, 26],
          turn: [1500, 2600],
          shape: (r) => ({ node: <Svg>{GINKGO_STYLES[styles[Math.floor(r() * styles.length)]].node}</Svg>, color: oneOf(r, GOLD) }),
        }),
        rng,
      )
    }
    case 'dandelion':
      // Seeds lifting off and floating up and away on a light wind.
      return falling(
        {
          count: 16,
          shape: () => ({ node: <Svg>{seedHead}</Svg>, color: 'color-mix(in oklab, var(--muted-foreground), transparent 15%)' }),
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
  }
}

/** The celebration for a lesson: a cheer above the heading and one of the effects. */
export function Celebration({ kind, seed = 1, ginkgo = 'mix' }: { kind: CelebrationKind; seed?: number; ginkgo?: GinkgoChoice }) {
  return (
    <>
      <p className="animate-streak text-base font-bold text-foreground">{CHEERS[Math.abs(Math.floor(seed)) % CHEERS.length]}</p>
      <div aria-hidden="true" className="contents">
        {particles(kind, seed, ginkgo)}
      </div>
    </>
  )
}

/** A still drawing of one ginkgo style, for choosing between them. */
export function GinkgoDrawing({ index, className }: { index: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('block text-[#e8b21c]', className)}>
      <Svg>{GINKGO_STYLES[index].node}</Svg>
    </span>
  )
}
