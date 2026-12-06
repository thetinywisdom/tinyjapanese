import { ChevronRight, Leaf } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import { entranceDelay, ItemRow } from '@/components/learn/ItemRow'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { FORMS, formsLearned, nextForm } from '@/learn/verbs'
import { grammarCounts, nextGrammar } from '@/learn/grammar'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { RowCard } from '@/components/GroupedList'
import { Pieces } from '@/components/learn/Ruby'
import course from '@/content/course'
import { counts, currentLevel } from '@/learn/counts'
import { allLearnedText, describeItems } from '@/learn/describe'
import { courseItem, nextLesson, type LessonItem } from '@/learn/lesson'
import { fillLevel, pickRound } from '@/learn/schedule'
import type { StartLevel } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const bigButton = 'h-13 w-full rounded-full text-base font-bold'
/** A group's one card (design system, Layout): the content of each Home group sits in it. */
const groupCard = 'flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]'

/**
 * Home's groups come in one after another only the first time Home shows after the app opens.
 * Home is seen many times a session; after that the page's own short fade is enough.
 */
let staggered = false

/**
 * A section on Home: one card with its title inside, big and bold (Brian's review: a small grey label above the card
 * was too easy to miss here). Home's cards are destinations, not a settings list, so they lead with a title.
 * `order` brings the cards in one after another.
 */
function HomeGroup({ label, order, children }: { label: string; order?: number; children: React.ReactNode }) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(groupCard, order !== undefined && 'animate-rise')}
      style={order !== undefined ? { animationDelay: `${entranceDelay(order)}ms` } : undefined}
    >
      <h2 id={id} className="text-xl font-bold">
        {label}
      </h2>
      {children}
    </section>
  )
}

/** For a learner who may know some already: a short test marks what they know as mastered. */
function TestLink({ to }: { to: string }) {
  return (
    <Button asChild variant="ghost" className="h-11 rounded-full text-base font-medium text-muted-foreground">
      <Link to={to}>Take a short test</Link>
    </Button>
  )
}

/** The first visit: where to start. One tap each; the test is for anyone unsure. */
function StartChoice({ onPick }: { onPick: (level: StartLevel) => void }) {
  const row = cn(
    'relative flex w-full items-center justify-between gap-3 px-4 py-3 text-start outline-none',
    'transition-[background-color] duration-150 ease-out hover:bg-secondary/60 focus-visible:bg-secondary/60',
    'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
    'after:absolute after:start-4 after:end-0 after:bottom-0 after:h-px after:bg-border in-[li:last-child]:after:hidden',
  )
  const choices: { level: StartLevel; label: string; detail: string }[] = [
    { level: 'kana', label: 'From the very beginning', detail: 'Hiragana and katakana first' },
    { level: 'N5', label: 'I can read kana', detail: 'Start with the first kanji' },
  ]
  return (
    <>
      <h1 className="animate-rise text-3xl font-bold tracking-[-0.01em] text-balance">Where would you like to start?</h1>
      <RowCard className="animate-rise [animation-delay:60ms]">
        {choices.map((c) => (
          <li key={c.level}>
            <button type="button" className={row} onClick={() => onPick(c.level)}>
              <span className="grid gap-0.5">
                <span className="text-base font-medium">{c.label}</span>
                <span className="text-base text-muted-foreground">{c.detail}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </RowCard>
      <Button asChild variant="secondary" className={cn(bigButton, 'animate-rise [animation-delay:110ms]')}>
        <Link to="/placement">Not sure? Take a short test</Link>
      </Button>
    </>
  )
}

/** Review's tiles: what is ready, as tiles at their own level, at most a row of them. */
const REVIEW_TILES = 6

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
  const readyKinds = [
    round.some((i) => i.id.startsWith('kana:')) && 'kana',
    round.some((i) => i.id.startsWith('kanji:')) && 'kanji',
    round.some((i) => i.id.startsWith('word:')) && 'words',
    round.some((i) => i.id.startsWith('form:')) && 'verb forms',
    round.some((i) => i.id.startsWith('grammar:')) && 'grammar patterns',
  ].filter(Boolean)
  const dueTiles = round
    .slice(0, REVIEW_TILES)
    .map((i) => courseItem(course, i.id))
    .filter((i): i is LessonItem => i !== null)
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
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-4 pt-8 pb-8 sm:px-6">
        <StartChoice onPick={setStart} />
      </main>
    )

  const pathMeter = onKana ? (
    <ProgressMeter done={kanaLearned} total={kanaTotal} text="Kana" />
  ) : (
    <ProgressMeter done={kanjiLearned} total={kanjiTotal} text={`${level} kanji`} />
  )
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 pt-6 pb-8 sm:px-6">
      <h1 className="sr-only">Tiny Japanese</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <HomeGroup label="Learn new" order={order(0)}>
          {upcoming.length ? (
            <>
              <ItemRow items={upcoming} label={`Your next ${describeItems(upcoming)}`} className="justify-start" />
              {pathMeter}
              <Button asChild className={`${bigButton} mt-auto`}>
                <Link to="/learn">Start lesson</Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-base">{allLearnedText}</p>
              {pathMeter}
            </>
          )}
        </HomeGroup>
        <HomeGroup label="Review" order={order(1)}>
          {round.length ? (
            <>
              <ItemRow
                items={dueTiles}
                label={`Some ${readyKinds.join(' and ')} are ready to review`}
                levelOf={(i) => fillLevel(progress.items[i.id])}
                className="justify-start"
              />
              <Button asChild variant="secondary" className={`${bigButton} mt-auto`}>
                <Link to="/review">Start review</Link>
              </Button>
            </>
          ) : (
            // All caught up: a quiet mark, and nothing to do.
            <div className="my-auto flex flex-col items-center gap-3 py-2 text-center">
              <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary/70">
                <Leaf className="size-6" strokeWidth={2} />
              </span>
              <p className="text-base font-medium">You're all caught up</p>
            </div>
          )}
        </HomeGroup>
        {/* Two more paths, once kana can be read: verb forms, one a lesson, and grammar, three patterns a lesson. */}
        {!onKana && (
          <HomeGroup label="Verb forms" order={order(2)}>
            {form ? (
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span lang="ja" className="font-jp text-xl">
                  〜{form.ending}
                </span>
                <span className="text-base text-muted-foreground">{form.name}</span>
              </p>
            ) : (
              <p className="text-base">You've learned every verb form.</p>
            )}
            <ProgressMeter done={formsLearned(progress)} total={FORMS.length} text="Verb forms" />
            {form && (
              <div className="mt-auto grid gap-1">
                <Button asChild variant="secondary" className={bigButton}>
                  <Link to="/verbs">Learn this form</Link>
                </Button>
                {formsLearned(progress) === 0 && <TestLink to="/placement/verbs" />}
              </div>
            )}
          </HomeGroup>
        )}
        {!onKana && (
          <HomeGroup label="Grammar" order={order(3)}>
            {grammarNext.length ? (
              <p lang="ja" className="flex flex-wrap gap-x-3 font-jp text-xl">
                {grammarNext.map((p) => (
                  <span key={p.id}>{p.furigana ? <Pieces text={p.furigana} /> : p.pattern}</span>
                ))}
              </p>
            ) : (
              <p className="text-base">You've learned every N5 and N4 grammar pattern.</p>
            )}
            <ProgressMeter done={grammarCount.learned} total={grammarCount.total} text={`${grammarLevel} grammar`} />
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
          </HomeGroup>
        )}
      </div>
      {/* A way back to kana for someone who skipped it; gone once they have been there. */}
      {start !== 'kana' && !Object.keys(progress.items).some((id) => id.startsWith('kana:')) && (
        <Button variant="ghost" className="mx-auto h-11 rounded-full text-base font-medium text-muted-foreground" onClick={() => setStart('kana')}>
          Learn kana first
        </Button>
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
