import { ChevronRight, CloudOff, Leaf } from 'lucide-react'
import { BottomBar } from '@/components/BottomBar'
import { EmptyState } from '@/components/EmptyState'
import { StepBack } from '@/components/StepBack'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Deck } from '@/components/learn/Deck'
import { ReportMistake } from '@/components/learn/ReportMistake'
import { GrammarCard } from '@/components/learn/GrammarCard'
import { ItemRow } from '@/components/learn/ItemRow'
import { Practice } from '@/components/learn/Practice'
import type { PracticeState } from '@/components/learn/practice-state'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Celebration, celebrationFor } from '@/components/learn/Celebration'
import { Pieces } from '@/components/learn/Ruby'
import { SessionHeader } from '@/components/learn/SessionHeader'
import course from '@/content/course'
import { practiceVerbs } from '@/learn/counts'
import { GRAMMAR_COMING, GRAMMAR_LAST, useGrammar, useGrammarFailed } from '@/content/grammar'
import { grammarCounts, grammarId, grammarWait, nextGrammar } from '@/learn/grammar'
import { WAIT } from '@/learn/wait-words'
import { courseItem, lessonQuestions, type LessonItem } from '@/learn/lesson'
import { seeded } from '@/learn/random'
import { fillLevel, learnAll } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const wide = 'mx-auto flex min-h-[calc(100dvh-1rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

type Step = { kind: 'teach'; index: number } | { kind: 'ready' } | { kind: 'practice' } | { kind: 'done' }
type GrammarItem = Extract<LessonItem, { kind: 'grammar' }>

const lessonItems = (p: { items: Record<string, unknown> }) =>
  nextGrammar(p)
    .map((x) => courseItem(course, grammarId(x.id)))
    .filter((i): i is GrammarItem => i?.kind === 'grammar')

/**
 * A grammar lesson: three patterns, a card each, then a practice: fill the gap, pick the meaning.
 * The patterns are saved as learned when the practice ends.
 */
function GrammarPage({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const [items, setItems] = useState(() => lessonItems(progress))
  const [step, setStep] = useState<Step>({ kind: 'teach', index: 0 })
  const [base] = useState(() => seed ?? Date.now())
  const [round, setRound] = useState(0)
  /** A practice paused to look at the lesson again, picked up where it was. */
  const [paused, setPaused] = useState<PracticeState | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (step.kind === 'done' || step.kind === 'ready') heading.current?.focus()
  }, [step.kind])

  // The next pattern is built on a verb form not learned yet: no lesson, the way to that form instead.
  const wait = grammarWait(progress)
  if (!items.length && wait)
    return (
      <EmptyState
        icon={Leaf}
        title={WAIT.title}
        note={
          <>
            <span lang="ja" className="mb-2 block font-jp text-xl text-foreground">
              {wait.pattern.furigana ? <Pieces text={wait.pattern.furigana} /> : wait.pattern.pattern}
            </span>
            {WAIT.note(wait.forms)}
          </>
        }
        actions={[
          { to: '/verbs', label: WAIT.button(wait.forms), primary: true },
          { to: '/', label: 'Back to Today' },
        ]}
      />
    )

  if (!items.length)
    return (
      <EmptyState icon={Leaf} title={`You’ve learned all grammar up to ${GRAMMAR_LAST}`} note={GRAMMAR_COMING ? `${GRAMMAR_COMING} is coming.` : undefined} actions={[
          { to: '/review', label: 'Review', primary: true },
          { to: '/', label: 'Back to Today' },
        ]} />
    )

  // The session says what it teaches: "Learn N5 grammar".
  const title = `Learn ${items[0].pattern.level} grammar`

  if (step.kind === 'teach') {
    const last = step.index === items.length - 1
    const current = items[step.index].pattern
    return (
      <main className={wide}>
        <SessionHeader heading title={title} pos={step.index} total={items.length} label="Lesson progress" />
        <p role="status" className="sr-only">
          Step {step.index + 1} of {items.length}: {current.pattern}, {current.meaning}
        </p>
        <Deck
          index={step.index}
          total={items.length}
          corner={<ReportMistake text={current.pattern} id={items[step.index].id} />}
          render={(i) => <GrammarCard pattern={items[i].pattern} />}
        />
        <BottomBar row>
          <StepBack label="Previous step" disabled={step.index === 0} onClick={() => setStep({ kind: 'teach', index: step.index - 1 })} />
          <Button
            className={cn(bigButton, 'flex-1')}
            onClick={() => setStep(last ? { kind: 'ready' } : { kind: 'teach', index: step.index + 1 })}
          >
            {last ? `Practice these ${items.length}` : 'Next'}
            {!last && <ChevronRight className="size-5" strokeWidth={2.5} aria-hidden="true" />}
          </Button>
        </BottomBar>
      </main>
    )
  }

  if (step.kind === 'ready')
    return (
      <main className={wide}>
        <SessionHeader title={title} value={100} label="Lesson progress" />
        <Card className="items-center gap-3 rounded-3xl px-5 py-6 text-center">
          <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
            Time to practice
          </h1>
          <ItemRow items={items} entrance="rise" delay={60} className="w-full" />
          <p className="max-w-[34ch] animate-rise text-base text-muted-foreground [animation-delay:300ms]">Fill each gap and pick each meaning.</p>
        </Card>
        <BottomBar row>
          <StepBack label="Read the steps again" onClick={() => setStep({ kind: 'teach', index: items.length - 1 })} />
          <Button className={cn(bigButton, 'flex-1')} onClick={() => setStep({ kind: 'practice' })}>
            {paused ? 'Back to practice' : 'Start practice'}
          </Button>
        </BottomBar>
      </main>
    )

  if (step.kind === 'practice')
    return (
      <main className={wide}>
        <h1 className="sr-only">Practice</h1>
        <Practice
          key={round}
          questions={lessonQuestions(items, course, seeded(base + round), practiceVerbs(course, progress))}
          resume={paused ?? undefined}
          onLookAgain={(sofar) => {
            setPaused(sofar)
            setStep({ kind: 'teach', index: items.length - 1 })
          }}
          onFinish={() => {
            update((p) => ({
              ...p,
              items: learnAll(
                p.items,
                items.map((i) => i.id),
                Date.now(),
              ),
            }))
            setPaused(null)
            setStep({ kind: 'done' })
          }}
        />
      </main>
    )

  const level = items[items.length - 1].pattern.level
  const { learned, total } = grammarCounts(progress, level)
  const upcoming = lessonItems(progress)
  return (
    <main className={`${wide} justify-center`}>
      {/* The lesson’s small win: a cheer and one of ten celebrations, taking turns lesson by lesson. */}
      <Card className="relative items-center gap-2 overflow-visible rounded-3xl px-5 py-5 text-center">
        <Celebration kind={celebrationFor(base + round)} seed={base + round} />
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-balance outline-none">
          You learned {items.length} grammar {items.length === 1 ? 'pattern' : 'patterns'}
        </h1>
        <ItemRow items={items} levelOf={(i) => fillLevel(progress.items[i.id])} entrance="pop" className="my-1 w-full" />
      </Card>
      <Card className="rounded-3xl px-5 py-5">
        <ProgressMeter done={learned} from={learned - items.length} total={total} text={`${level} grammar`} />
      </Card>
      <BottomBar>
        {/* When the next pattern waits for a verb form, the way on is that form. */}
        {!upcoming.length && wait && (
          <Button asChild className={bigButton}>
            <Link to="/verbs">{WAIT.button(wait.forms)}</Link>
          </Button>
        )}
        {upcoming.length > 0 && (
          <Button
            className={bigButton}
            onClick={() => {
              setItems(upcoming)
              setRound((r) => r + 1)
              setStep({ kind: 'teach', index: 0 })
            }}
          >
            Learn {upcoming.length} more
          </Button>
        )}
        <Button asChild variant="secondary" className={bigButton}>
          <Link to="/">Done</Link>
        </Button>
      </BottomBar>
    </main>
  )
}

/** Shows the lesson once the grammar patterns have loaded. */
export default function Grammar({ seed }: { seed?: number }) {
  const all = useGrammar(true)
  const [failed, retry] = useGrammarFailed()
  if (all) return <GrammarPage seed={seed} />
  // Offline with nothing saved yet: say so, with a way to try again and the way back.
  if (failed)
    return (
      <EmptyState
        icon={CloudOff}
        title="Grammar didn’t load"
        note="Check your connection and try again."
        actions={[
          { onClick: retry, label: 'Try again', primary: true },
          { to: '/', label: 'Back to Today' },
        ]}
      />
    )
  // While it loads, the lesson’s header is already there, with its way out.
  return (
    <main className={wide}>
      <SessionHeader heading title="Learn grammar" />
    </main>
  )
}
