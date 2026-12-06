import { Leaf } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import { entranceDelay, ItemRow } from '@/components/learn/ItemRow'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { FORMS, formsLearned, nextForm } from '@/learn/verbs'
import { grammarCounts, nextGrammar } from '@/learn/grammar'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import course from '@/content/course'
import { counts, currentLevel } from '@/learn/counts'
import { allLearnedText } from '@/learn/describe'
import { describeItems } from '@/learn/describe'
import { courseItem, nextLesson } from '@/learn/lesson'
import { pickRound } from '@/learn/schedule'
import type { StartLevel } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'

/**
 * Home's cards come in one after another only the first time Home shows after the app opens.
 * Home is seen many times a session; after that the page's own short fade is enough.
 */
let staggered = false

/** A card on Home. `order` brings the cards in one after another, a few frames apart. */
function HomeCard({ title, order, children }: { title: string; order?: number; children: React.ReactNode }) {
  const id = useId()
  return (
    <Card
      role="region"
      aria-labelledby={id}
      className={cn('gap-3 rounded-3xl px-5 py-5', order !== undefined && 'animate-rise')}
      style={order !== undefined ? { animationDelay: `${entranceDelay(order)}ms` } : undefined}
    >
      <CardTitle id={id} role="heading" aria-level={2} className="text-lg font-extrabold">
        {title}
      </CardTitle>
      {children}
    </Card>
  )
}

/** The first visit: where to start. One tap each; the test is for anyone unsure. */
function StartChoice({ onPick }: { onPick: (level: StartLevel) => void }) {
  const option = 'h-auto w-full flex-col items-start gap-0.5 rounded-2xl bg-card px-4 py-3 text-left whitespace-normal'
  return (
    <HomeCard title="Where would you like to start?">
      <div className="grid gap-2">
        {/* The first visit only: the choices arrive one after another, never holding up a tap. */}
        <Button
          variant="outline"
          className={cn(option, 'animate-rise')}
          style={{ animationDelay: `${entranceDelay(1)}ms` }}
          onClick={() => onPick('kana')}
        >
          <span className="text-[15px] font-bold">From the very beginning</span>
          <span className="text-sm font-normal text-muted-foreground">Learn hiragana and katakana first</span>
        </Button>
        <Button
          variant="outline"
          className={cn(option, 'animate-rise')}
          style={{ animationDelay: `${entranceDelay(2)}ms` }}
          onClick={() => onPick('N5')}
        >
          <span className="text-[15px] font-bold">I can read kana</span>
          <span className="text-sm font-normal text-muted-foreground">Start with the first kanji</span>
        </Button>
      </div>
      <Button asChild variant="secondary" className={cn(bigButton, 'animate-rise')} style={{ animationDelay: `${entranceDelay(3)}ms` }}>
        <Link to="/placement">Not sure? Take a short test</Link>
      </Button>
    </HomeCard>
  )
}

/** For a learner who may know some already: a short test marks what they know as mastered. */
function TestLink({ to }: { to: string }) {
  return (
    <Button asChild variant="ghost" className="h-10 rounded-full text-[13px] font-bold text-muted-foreground">
      <Link to={to}>Know some already? Take a short test</Link>
    </Button>
  )
}

function HomePage() {
  const { progress, update } = useProgress()
  const [stagger] = useState(() => !staggered)
  useEffect(() => {
    staggered = true
  }, [])
  const order = (n: number) => (stagger ? n : undefined)
  const setStart = (startLevel: StartLevel) => update((p) => ({ ...p, settings: { ...p.settings, startLevel } }))
  const start = progress.settings.startLevel
  const [now] = useState(() => Date.now())
  const upcoming = nextLesson(course, progress)
  const round = pickRound(
    Object.values(progress.items).filter((i) => courseItem(course, i.id)),
    now,
  )
  const ready = round.length > 0
  const readyKinds = [
    round.some((i) => i.id.startsWith('kana:')) && 'kana',
    round.some((i) => i.id.startsWith('kanji:')) && 'kanji',
    round.some((i) => i.id.startsWith('word:')) && 'words',
    round.some((i) => i.id.startsWith('form:')) && 'verb forms',
    round.some((i) => i.id.startsWith('grammar:')) && 'grammar patterns',
  ].filter(Boolean)
  const level = currentLevel(course, progress)
  const { kanjiLearned, kanjiTotal, kanaLearned, kanaTotal } = counts(course, progress, level)
  const choosing = start === null && Object.keys(progress.items).length === 0
  const onKana = start === 'kana' && kanaLearned < kanaTotal
  const form = nextForm(progress)
  const grammarNext = nextGrammar(progress)
  const grammarLevel = grammarNext[0]?.level ?? 'N4'
  const grammarCount = grammarCounts(progress, grammarLevel)

  if (choosing)
    return (
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-4 pb-8 sm:px-6">
        <h1 className="sr-only">Tiny Japanese</h1>
        <StartChoice onPick={setStart} />
      </main>
    )

  const pathMeter = onKana ? (
    <ProgressMeter done={kanaLearned} total={kanaTotal} text="kana learned" />
  ) : (
    <ProgressMeter done={kanjiLearned} total={kanjiTotal} text={`${level} kanji learned`} />
  )
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 pb-8 sm:px-6">
      <h1 className="sr-only">Tiny Japanese</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <HomeCard title="Learn new" order={order(0)}>
          {upcoming.length ? (
            <>
              <CardDescription className="-mt-2">Your next {describeItems(upcoming)}</CardDescription>
              <ItemRow items={upcoming} />
              {pathMeter}
              <Button asChild className={`${bigButton} mt-auto`}>
                <Link to="/learn">Start lesson</Link>
              </Button>
            </>
          ) : (
            <>
              <CardDescription className="-mt-2">{allLearnedText}</CardDescription>
              {pathMeter}
            </>
          )}
        </HomeCard>
        <HomeCard title="Review" order={order(1)}>
          {ready ? (
            <>
              <CardDescription className="-mt-2">Some {readyKinds.join(' and ')} are ready to review</CardDescription>
              <Button asChild variant="secondary" className={`${bigButton} mt-auto`}>
                <Link to="/review">Start a round</Link>
              </Button>
            </>
          ) : (
            <>
              <CardDescription className="-mt-2">Nothing to review right now</CardDescription>
              {/* All caught up: a quiet mark filling the space, nothing to do. */}
              <div aria-hidden="true" className="my-auto flex justify-center py-3 text-primary/70">
                <span className="grid size-14 place-items-center rounded-full bg-primary/10">
                  <Leaf className="size-6" strokeWidth={2} />
                </span>
              </div>
            </>
          )}
        </HomeCard>
      </div>
      {/* Two more paths, once kana can be read: verb forms, one a lesson, and grammar, three patterns a lesson. */}
      {!onKana && (
        <div className="grid gap-4 sm:grid-cols-2">
          <HomeCard title="Verb forms" order={order(2)}>
            {form ? (
              <CardDescription className="-mt-2">
                Next: the {form.name} (
                <span lang="ja" className="font-jp">
                  〜{form.ending}
                </span>
                )
              </CardDescription>
            ) : (
              <CardDescription className="-mt-2">You've learned every verb form.</CardDescription>
            )}
            <ProgressMeter done={formsLearned(progress)} total={FORMS.length} text="verb forms learned" />
            {form && (
              <div className="mt-auto grid gap-1">
                <Button asChild variant="secondary" className={bigButton}>
                  <Link to="/verbs">Learn this form</Link>
                </Button>
                {formsLearned(progress) === 0 && <TestLink to="/placement/verbs" />}
              </div>
            )}
          </HomeCard>
          <HomeCard title="Grammar" order={order(3)}>
            {grammarNext.length ? (
              <CardDescription className="-mt-2">
                Next:{' '}
                <span lang="ja" className="font-jp">
                  {grammarNext.map((p) => p.pattern).join(', ')}
                </span>
              </CardDescription>
            ) : (
              <CardDescription className="-mt-2">You've learned every N5 and N4 grammar pattern.</CardDescription>
            )}
            <ProgressMeter done={grammarCount.learned} total={grammarCount.total} text={`${grammarLevel} grammar patterns learned`} />
            {grammarNext.length > 0 && (
              <div className="mt-auto grid gap-1">
                <Button asChild variant="secondary" className={bigButton}>
                  <Link to="/grammar">
                    Learn {grammarNext.length} {grammarNext.length === 1 ? 'pattern' : 'patterns'}
                  </Link>
                </Button>
                {grammarCount.learned === 0 && grammarLevel === 'N5' && <TestLink to="/placement/grammar" />}
              </div>
            )}
          </HomeCard>
        </div>
      )}
      {start !== 'kana' && kanaLearned < kanaTotal && (
        <p className="mt-4 text-center text-[13px] text-muted-foreground">
          Can't read kana yet?{' '}
          <Button variant="link" className="h-auto p-0 text-[13px] font-bold text-foreground underline" onClick={() => setStart('kana')}>
            Learn kana first
          </Button>
        </p>
      )}
    </main>
  )
}

export default function Home() {
  return (
    <LevelGate>
      <HomePage />
    </LevelGate>
  )
}
