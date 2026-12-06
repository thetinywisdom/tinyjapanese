import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Celebration, CELEBRATIONS, type CelebrationKind } from '@/components/learn/Celebration'
import { CheckBadge } from '@/components/learn/RightMark'
import { StreakBadge, STREAK_STYLES, type StreakStyle } from '@/components/learn/StreakBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const NAMES: Record<CelebrationKind, string> = {
  confetti: 'Confetti',
  'confetti-flutter': 'Fluttering confetti',
  'confetti-pop': 'Confetti pop',
  'confetti-gold': 'Gold confetti',
  'confetti-teal': 'Teal confetti',
  'confetti-curtain': 'Confetti sweep',
  sakura: 'Sakura',
  'sakura-breeze': 'Sakura breeze',
  ume: 'Plum blossoms',
  'summer-leaves': 'Summer leaves',
  fireflies: 'Fireflies',
  dandelion: 'Dandelion seeds',
  momiji: 'Autumn maple',
  ginkgo: 'Ginkgo',
  snow: 'Snow',
  'snow-crystals': 'Snowflakes',
  hop: 'Tile hop',
  'hop-confetti': 'Hop and confetti',
  'hop-sakura': 'Hop and sakura',
  'tile-flip': 'Tile flip',
  'tile-squash': 'Tile bounce',
  'tile-wiggle': 'Tile wiggle',
}

/** The end-of-lesson celebrations in groups, so the list is easy to scan. */
const GROUPS: { name: string; kinds: CelebrationKind[] }[] = [
  {
    name: 'Confetti',
    kinds: CELEBRATIONS.filter((k) => k.startsWith('confetti')),
  },
  {
    name: 'Seasons',
    kinds: ['sakura', 'sakura-breeze', 'ume', 'summer-leaves', 'fireflies', 'dandelion', 'momiji', 'ginkgo', 'snow', 'snow-crystals'],
  },
  {
    name: 'Tiles',
    kinds: ['hop', 'hop-confetti', 'hop-sakura', 'tile-flip', 'tile-squash', 'tile-wiggle'],
  },
]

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
  const [kind, setKind] = useState<StreakStyle>('pill')
  const [streak, setStreak] = useState(3)
  const [play, setPlay] = useState(0)
  const show = (k: StreakStyle, n = streak) => {
    setKind(k)
    setStreak(n)
    setPlay((p) => p + 1)
  }
  return (
    <section aria-labelledby="streaks" className="flex flex-col gap-4">
      <h2 id="streaks" className="text-lg font-extrabold">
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
          <div className="flex h-13 w-full items-center rounded-2xl border-2 border-correct bg-card px-4 font-jp text-[22px]">ひとつ</div>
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

/** A page to try the end-of-lesson celebrations and the ten "in a row" styles. */
export default function Celebrations() {
  const [kind, setKind] = useState<CelebrationKind>('confetti')
  const [play, setPlay] = useState(0)
  const show = (k: CelebrationKind) => {
    setKind(k)
    setPlay((p) => p + 1)
  }
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-4 pb-8">
      <h1 className="text-[22px] font-extrabold">Celebrations</h1>
      <StreakStyles />
      <h2 className="mt-6 text-lg font-extrabold">End of a lesson</h2>
      <p className="-mt-2 text-sm text-muted-foreground">Tap one to play it. Lessons take turns through all {CELEBRATIONS.length}.</p>
      {GROUPS.map((g) => (
        <div key={g.name} className="flex flex-col gap-2">
          <h3 className="text-[13px] font-bold text-muted-foreground">{g.name}</h3>
          <div className="flex flex-wrap gap-2">
            {g.kinds.map((k) => (
              <Button
                key={k}
                variant={k === kind ? 'default' : 'secondary'}
                size="sm"
                className="rounded-full"
                aria-pressed={k === kind}
                onClick={() => show(k)}
              >
                {CELEBRATIONS.indexOf(k) + 1}. {NAMES[k]}
              </Button>
            ))}
          </div>
        </div>
      ))}
      <Card key={`${kind}-${play}`} className="relative mt-4 items-center gap-2 overflow-visible rounded-3xl px-5 py-5 text-center">
        {play > 0 && <Celebration kind={kind} seed={play} />}
        <h2 className="text-[22px] font-extrabold text-balance">You learned 3 kanji and 2 words</h2>
        <ul lang="ja" className="my-1 flex flex-wrap justify-center gap-1.5 font-jp">
          {['不安', '思い出', '王', '耳', '石'].map((t, i) => (
            <li
              key={t}
              className={cn(
                'flex min-w-11 animate-pop items-center justify-center rounded-xl bg-secondary py-1.5 text-[30px] leading-tight whitespace-nowrap',
                t.length > 1 ? 'flex-[1_0_auto] px-3' : 'max-w-20 flex-1 px-2',
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {t}
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-muted-foreground">They'll come back for review when they're due.</p>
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
    </main>
  )
}
