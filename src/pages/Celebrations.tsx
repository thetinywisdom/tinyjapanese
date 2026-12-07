import { RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Celebration,
  DEFAULT_CELEBRATION,
  GINKGO_MIX,
  GINKGO_STYLES,
  GinkgoDrawing,
  SEASONAL,
  seasonOf,
  type CelebrationKind,
  type GinkgoChoice,
  type Season,
} from '@/components/learn/Celebration'
import { BackLink } from '@/components/BackLink'
import { CheckBadge } from '@/components/learn/RightMark'
import { StreakBadge, STREAK_STYLE, STREAK_STYLES, type StreakStyle } from '@/components/learn/StreakBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const NAMES: Record<CelebrationKind, string> = {
  'hop-flutter': 'Tile hop and confetti',
  sakura: 'Sakura',
  dandelion: 'Dandelion seeds',
  'summer-leaves': 'Summer leaves',
  momiji: 'Autumn maple',
  ginkgo: 'Ginkgo',
  snow: 'Snow',
}

const SEASON_NAMES: Record<Season, string> = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' }

const STREAK_NAMES: Record<StreakStyle, string> = {
  pill: 'Pill',
  roll: 'Counter roll',
  flame: 'Big flame',
  sparks: 'Sparks',
  wave: 'Letter wave',
  shine: 'Shine',
  dots: 'Dots to five',
  pulse: 'Pulse',
  sticker: 'Sticker',
  combo: 'Combo',
}

/** The ten ways to show a run of right answers, under a stand-in right answer. */
function StreakStyles() {
  const [kind, setKind] = useState<StreakStyle>(STREAK_STYLE)
  const [streak, setStreak] = useState(3)
  const [play, setPlay] = useState(0)
  const show = (k: StreakStyle, n = streak) => {
    setKind(k)
    setStreak(n)
    setPlay((p) => p + 1)
  }
  return (
    <section aria-labelledby="streaks" className="flex flex-col gap-4">
      <h2 id="streaks" className="text-xl font-bold">
        In a row
      </h2>
      <div className="flex flex-wrap gap-2">
        {STREAK_STYLES.map((k, i) => (
          <Button
            key={k}
            variant={k === kind ? 'default' : 'secondary'}
            size="sm"
            className="rounded-full"
            aria-pressed={k === kind}
            onClick={() => show(k)}
          >
            {i + 1}. {STREAK_NAMES[k]}
          </Button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-full">
          <div className="flex h-13 w-full items-center rounded-2xl border-2 border-mastered-edge bg-card px-4 font-jp text-2xl">ひとつ</div>
          <CheckBadge key={play} className="absolute end-4 top-1/2 size-6 -translate-y-1/2" />
        </div>
        <div data-streak-stage className="flex min-h-14 w-full items-center justify-center py-4">
          <StreakBadge key={`${kind}-${play}`} kind={kind} streak={streak} />
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" className="h-11 flex-1 rounded-full font-bold" onClick={() => show(kind, streak + 1)}>
          Next right answer ({streak + 1} in a row)
        </Button>
        <Button variant="ghost" className="h-11 rounded-full font-bold" onClick={() => show(kind, 3)}>
          <RotateCcw aria-hidden="true" />
          From 3
        </Button>
      </div>
    </section>
  )
}

/** A chip that plays one celebration. */
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button variant={on ? 'default' : 'secondary'} size="sm" className="rounded-full" aria-pressed={on} onClick={onClick}>
      {children}
    </Button>
  )
}

/** A page to try the end-of-lesson celebrations and the ten "in a row" styles. */
export default function Celebrations() {
  const [kind, setKind] = useState<CelebrationKind>(DEFAULT_CELEBRATION)
  const [ginkgo, setGinkgo] = useState<GinkgoChoice>('mix')
  const [play, setPlay] = useState(0)
  const show = (k: CelebrationKind, g = ginkgo) => {
    setKind(k)
    setGinkgo(g)
    setPlay((p) => p + 1)
  }
  const now = seasonOf(new Date())
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-4 pb-8">
      <BackLink to="/" label="Today" className="mt-1 -mb-2" />
      <h1 className="text-2xl font-bold">Celebrations</h1>
      <StreakStyles />
      <h2 className="mt-6 text-xl font-bold">End of a lesson</h2>
      <p className="-mt-2 text-base text-muted-foreground">
        Lessons take turns between the default and what falls this season. It's {SEASON_NAMES[now].toLowerCase()} now, so that's{' '}
        {SEASONAL[now].map((k) => NAMES[k].toLowerCase()).join(' and ')}.
      </p>
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold text-muted-foreground">Default</h3>
        <div className="flex flex-wrap gap-2">
          <Chip on={kind === DEFAULT_CELEBRATION} onClick={() => show(DEFAULT_CELEBRATION)}>
            {NAMES[DEFAULT_CELEBRATION]}
          </Chip>
        </div>
      </div>
      {(Object.keys(SEASONAL) as Season[]).map((season) => (
        <div key={season} className="flex flex-col gap-2">
          <h3 className="text-xs font-bold text-muted-foreground">
            {SEASON_NAMES[season]}
            {season === now && ' (now)'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {SEASONAL[season].map((k) => (
              <Chip key={k} on={k === kind && (k !== 'ginkgo' || ginkgo === 'mix')} onClick={() => show(k, 'mix')}>
                {NAMES[k]}
              </Chip>
            ))}
          </div>
        </div>
      ))}
      <Card key={`${kind}-${play}`} className="relative mt-4 items-center gap-2 overflow-visible rounded-3xl px-5 py-5 text-center">
        {play > 0 && <Celebration kind={kind} seed={play} ginkgo={ginkgo} />}
        <h2 className="text-2xl font-bold text-balance">You learned 3 kanji and 2 words</h2>
        <ul lang="ja" className="my-1 flex flex-wrap justify-center gap-1.5 font-jp">
          {['不安', '思い出', '王', '耳', '石'].map((t, i) => (
            <li
              key={t}
              className={cn(
                'flex min-w-11 animate-pop items-center justify-center rounded-xl bg-secondary py-1.5 text-3xl leading-tight whitespace-nowrap',
                t.length > 1 ? 'flex-[1_0_auto] px-3' : 'max-w-20 flex-1 px-2',
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {t}
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">They'll come back for review when they're due.</p>
      </Card>
      <div className="flex gap-2">
        <Button variant="secondary" className="h-11 flex-1 rounded-full font-bold" onClick={() => show(kind)}>
          <RotateCcw aria-hidden="true" />
          Play again
        </Button>
        <Button asChild variant="ghost" className="h-11 rounded-full font-bold">
          <Link to="/">Home</Link>
        </Button>
      </div>
      <section aria-labelledby="ginkgo" className="mt-6 flex flex-col gap-3">
        <h2 id="ginkgo" className="text-xl font-bold">
          Ginkgo leaves
        </h2>
        <p className="-mt-2 text-base text-muted-foreground">
          Lessons mix {GINKGO_MIX.map((i) => i + 1).join(', ')}, so the leaves look naturally different. Tap one to watch it fall on its
          own.
        </p>
        <ul className="grid grid-cols-5 gap-2">
          {GINKGO_STYLES.map((g, i) => {
            const on = kind === 'ginkgo' && ginkgo === i
            return (
              <li key={g.name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => show('ginkgo', i)}
                  className={cn(
                    'flex w-full flex-col items-center gap-1 rounded-2xl border-2 bg-card px-1 pt-2 pb-1.5 transition-[border-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
                    on ? 'border-foreground' : 'border-transparent',
                  )}
                >
                  <GinkgoDrawing index={i} className="size-12" />
                  <span className="text-xs leading-tight font-bold">
                    {i + 1}. {g.name}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
