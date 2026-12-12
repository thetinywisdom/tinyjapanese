import { Leaf } from 'lucide-react'
import { Fragment, useEffect, useId, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { PracticeSheet } from './practice/PracticeSheet'
import { entranceDelay, fitRow, ItemRow } from '@/components/learn/ItemRow'
import { useWidth } from './progress/parts'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { FORMS, formsLearned, nextForm } from '@/learn/verbs'
import { GRAMMAR_COMING, GRAMMAR_LAST } from '@/content/grammar'
import { furthestBehind } from '@/learn/behind'
import { grammarCounts, grammarUpNext, grammarWait, nextGrammar } from '@/learn/grammar'

import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { Pieces } from '@/components/learn/Ruby'
import { LEARN_FORMS, WaitLine } from '@/components/learn/WaitLine'
import course from '@/content/course'
import { counts, currentLevel } from '@/learn/counts'
import { allLearnedText, describeItems, listOf } from '@/learn/describe'
import { courseItem, nextLesson, type LessonItem } from '@/learn/lesson'
import { fillLevel, pickRound } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/Logo'

const bigButton = 'h-13 w-full rounded-full text-base font-bold'
/** A group’s one card (design system, Layout): the content of each Home group sits in it. */
// Side by side (tablet and up) each card takes four rows of the page's grid: title, tiles, line, buttons. Cards in a
// row share those rows, so their main buttons line up even when one card has no line.
const groupCard =
  'flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)] sm:row-span-4 sm:grid sm:grid-rows-subgrid sm:content-start'

/**
 * Home’s groups come in one after another only the first time Home shows after the app opens.
 * Home is seen many times a session; after that the page’s own short fade is enough.
 */
let staggered = false

/**
 * A section on Home: one card with its title inside, big and bold (Brian’s review: a small grey label above the card
 * was too easy to miss here). Home’s cards are destinations, not a settings list, so they lead with a title.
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
      <Link to={to}>Find your level</Link>
    </Button>
  )
}

/** Review’s tiles: what is ready, as tiles at their own level, one row of them and a +N stack for the rest. */

function HomePage() {
  const { progress } = useProgress()
  const [stagger] = useState(() => !staggered)
  useEffect(() => {
    staggered = true
  }, [])
  const order = (n: number) => (stagger ? n : undefined)
  const start = progress.settings.startLevel
  const [now] = useState(() => Date.now())
  const [practice, setPractice] = useState(false)
  const upcoming = nextLesson(course, progress)
  const round = pickRound(
    Object.values(progress.items).filter((i) => courseItem(course, i.id)),
    now,
  )
  const readyKinds = [
    round.some((i) => i.id.startsWith('kana:')) && 'kana',
    round.some((i) => i.id.startsWith('kanji:')) && 'kanji',
    round.some((i) => i.id.startsWith('word:')) && 'words',
    round.some((i) => i.id.startsWith('form:') || i.id.startsWith('exception:')) && 'verb forms',
    round.some((i) => i.id.startsWith('grammar:')) && 'grammar patterns',
  ].filter((k): k is string => Boolean(k))
  const [reviewRow, reviewWidth] = useWidth<HTMLUListElement>()
  const [learnRow, learnWidth] = useWidth<HTMLUListElement>()
  const dueAll = round.map((i) => courseItem(course, i.id)).filter((i): i is LessonItem => i !== null)
  const dueTiles = dueAll.slice(0, fitRow(dueAll, reviewWidth))
  const level = currentLevel(course, progress)
  const { kanjiLearned, kanjiTotal, kanaLearned, kanaTotal } = counts(course, progress, level)
  const choosing = start === null && Object.keys(progress.items).length === 0
  const onKana = start === 'kana' && kanaLearned < kanaTotal
  const form = nextForm(progress)
  const grammarNext = nextGrammar(progress)
  // While the next pattern waits for a verb form there is no grammar lesson: the card shows that pattern and its form.
  const wait = grammarWait(progress)
  const grammarLevel = grammarUpNext(progress)?.level ?? 'N4'
  const grammarCount = grammarCounts(progress, grammarLevel)

  // The first visit starts with the welcome and its level check.
  if (choosing) return <Navigate to="/welcome" replace />

  // A path that has fallen behind the kanji swaps places with Learn new, worked out as Today opens (no motion for it).
  // With no review due its button is the filled one; with a review due, Start review keeps that.
  const lead = furthestBehind(course, progress)
  const filled = (area: typeof lead) => (lead === area && !round.length ? 'default' : 'secondary')

  const pathMeter = onKana ? (
    <ProgressMeter done={kanaLearned} total={kanaTotal} text="Kana" />
  ) : (
    <ProgressMeter done={kanjiLearned} total={kanjiTotal} text={`${level} kanji`} />
  )
  // Usual order: Learn new, Review, Verb forms, Grammar. A path that is behind goes first and Learn new last; Review
  // stays second. The DOM order changes, so the keyboard and the stagger follow what the eye sees.
  type Group = 'learn' | 'review' | 'verbs' | 'grammar'
  const at: Group[] = !lead ? ['learn', 'review', 'verbs', 'grammar'] : [lead, 'review', lead === 'verbs' ? 'grammar' : 'verbs', 'learn']
  // Two more paths, once kana can be read: verb forms, one a lesson, and grammar, three patterns a lesson.
  const groups = {
    learn: (
      <HomeGroup label="Learn new" order={order(at.indexOf('learn'))}>
        {upcoming.length ? (
          <>
            {/* One row, like Review's: when the lesson's tiles don't all fit, the last few become a +N stack. */}
            <ItemRow
              items={upcoming.slice(0, fitRow(upcoming, learnWidth))}
              more={upcoming.length - fitRow(upcoming, learnWidth)}
              rowRef={learnRow}
              label={`Your next ${describeItems(upcoming)}`}
              className="justify-start"
            />
            {pathMeter}
            {/* With reviews due, Start review gets the filled button: reviews keep what you’ve learned. With none due, a path
                  that is behind takes it. */}
            <Button asChild variant={round.length || lead ? 'secondary' : 'default'} className={bigButton}>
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
    ),
    review: (
      <HomeGroup label="Review" order={order(at.indexOf('review'))}>
        {round.length ? (
          <>
            <ItemRow
              items={dueTiles}
              more={dueAll.length - dueTiles.length}
              rowRef={reviewRow}
              label={`${listOf(readyKinds)} to review`}
              levelOf={(i) => fillLevel(progress.items[i.id])}
              className="justify-start"
            />
            {/* No line here: an empty row keeps Start review level with Start lesson beside it. */}
            <div aria-hidden="true" className="hidden sm:block" />
            <div className="grid content-start gap-1">
              <Button asChild className={bigButton}>
                <Link to="/review">Start review</Link>
              </Button>
              <Button variant="ghost" className="h-11 rounded-full text-base font-medium text-muted-foreground" onClick={() => setPractice(true)}>
                Practice freely
              </Button>
            </div>
          </>
        ) : (
          // Everything reviewed for now: a quiet mark, and practice as the one way forward.
          <div className="my-auto flex flex-col items-center gap-3 py-2 text-center sm:row-span-3">
            <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary/70">
              <Leaf className="size-6" strokeWidth={2} />
            </span>
            <p className="text-base font-medium">You’ve reviewed everything for now.</p>
            <Button variant="secondary" className={`${bigButton} mt-1`} onClick={() => setPractice(true)}>
              Practice anyway
            </Button>
          </div>
        )}
      </HomeGroup>
    ),
    verbs: !onKana && (
      <HomeGroup label="Verb forms" order={order(at.indexOf('verbs'))}>
        {form ? (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span lang="ja" className="font-jp text-xl">
              〜{form.ending}
            </span>
            <span className="text-base text-muted-foreground">{form.name}</span>
          </p>
        ) : (
          <p className="text-base">You’ve learned every verb form.</p>
        )}
        <ProgressMeter done={formsLearned(progress)} total={FORMS.length} text="Verb forms" />
        {form && (
          <div className="grid content-start gap-1">
            <Button asChild variant={filled('verbs')} className={bigButton}>
              <Link to="/verbs">Learn this form</Link>
            </Button>
            {formsLearned(progress) === 0 && <TestLink to="/placement/verbs" />}
          </div>
        )}
      </HomeGroup>
    ),
    grammar: !onKana && (
      <HomeGroup label="Grammar" order={order(at.indexOf('grammar'))}>
        {wait ? (
          // The pattern and why it waits share one row of the card, so its button still lines up with the card beside it.
          <div className="flex flex-col gap-1">
            <p lang="ja" className="font-jp text-xl">
              {wait.pattern.furigana ? <Pieces text={wait.pattern.furigana} /> : wait.pattern.pattern}
            </p>
            <p className="text-base text-muted-foreground">
              <WaitLine forms={wait.forms} />
            </p>
          </div>
        ) : grammarNext.length ? (
          <p lang="ja" className="flex flex-wrap gap-x-3 font-jp text-xl">
            {grammarNext.map((p) => (
              <span key={p.id}>{p.furigana ? <Pieces text={p.furigana} /> : p.pattern}</span>
            ))}
          </p>
        ) : (
          <p className="text-base">
            You’ve learned every grammar pattern up to {GRAMMAR_LAST}.{GRAMMAR_COMING && ` ${GRAMMAR_COMING} is coming.`}
          </p>
        )}
        <ProgressMeter done={grammarCount.learned} total={grammarCount.total} text={`${grammarLevel} grammar`} />
        {wait ? (
          <div className="grid content-start gap-1">
            <Button asChild variant="secondary" className={bigButton}>
              <Link to="/verbs">{LEARN_FORMS}</Link>
            </Button>
            {grammarCount.learned === 0 && grammarLevel === 'N5' && <TestLink to="/placement/grammar" />}
          </div>
        ) : (
          grammarNext.length > 0 && (
            <div className="grid content-start gap-1">
              <Button asChild variant={filled('grammar')} className={bigButton}>
                <Link to="/grammar">
                  Learn {grammarNext.length} {grammarNext.length === 1 ? 'pattern' : 'patterns'}
                </Link>
              </Button>
              {grammarCount.learned === 0 && grammarLevel === 'N5' && <TestLink to="/placement/grammar" />}
            </div>
          )
        )}
      </HomeGroup>
    ),
  }

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 pt-[env(safe-area-inset-top)] pb-8 sm:px-6">
      <h1 className="sr-only">Komichi</h1>
      {/* The app’s name, once, where you land each day. It scrolls away with the page. */}
      <div className="-mb-2 flex h-14 items-center justify-center">
        <Logo stone={18} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {at.map((k) => (
          <Fragment key={k}>{groups[k]}</Fragment>
        ))}
      </div>
      <PracticeSheet open={practice} onOpenChange={setPractice} />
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
