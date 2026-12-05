import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Deck } from '@/components/learn/Deck'
import { GrammarCard } from '@/components/learn/GrammarCard'
import { Practice } from '@/components/learn/Practice'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import course from '@/content/course'
import { GRAMMAR_INDEX, useGrammar } from '@/content/grammar'
import { grammarCounts, grammarId, nextGrammar } from '@/learn/grammar'
import { courseItem, lessonQuestions, type LessonItem } from '@/learn/lesson'
import { seeded } from '@/learn/random'
import { learnAll } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'
import { reportUrl } from '@/lib/report'
import { cn } from '@/lib/utils'

const wide = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'

type Step = { kind: 'teach'; index: number } | { kind: 'practice' } | { kind: 'done' }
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
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (step.kind === 'done') heading.current?.focus()
  }, [step.kind])

  if (!items.length)
    return (
      <main className={wide}>
        <h1 className="sr-only">Grammar</h1>
        <Card className="rounded-3xl px-5 py-5 text-center">
          <p className="text-base font-bold">You've learned all {GRAMMAR_INDEX.length} N5 and N4 grammar patterns. N3 is coming.</p>
        </Card>
        <Button asChild variant="secondary" className={bigButton}>
          <Link to="/">Done</Link>
        </Button>
      </main>
    )

  if (step.kind === 'teach') {
    const last = step.index === items.length - 1
    const current = items[step.index].pattern
    return (
      <main className={wide}>
        <div className="flex items-center justify-between">
          <h1 className="text-[15px] font-extrabold">Learn grammar</h1>
          <span className="text-sm font-semibold text-muted-foreground">
            {step.index + 1} of {items.length}
          </span>
        </div>
        <Progress value={((step.index + 1) / items.length) * 100} aria-label="Lesson progress" className="h-1" />
        <p role="status" className="sr-only">
          Card {step.index + 1} of {items.length}: {current.pattern}, {current.meaning}
        </p>
        <Deck index={step.index} total={items.length} render={(i) => <GrammarCard pattern={items[i].pattern} />} />
        <p className="-mt-1 text-center">
          <a
            href={reportUrl(current.pattern, items[step.index].id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center px-2 text-[13px] font-semibold text-muted-foreground underline-offset-4 hover:underline"
          >
            Report a mistake on this card
            <span className="sr-only"> (opens GitHub in a new tab)</span>
          </a>
        </p>
        <div className="mt-auto flex gap-2.5 pt-2">
          <Button
            variant="secondary"
            aria-label="Previous card"
            disabled={step.index === 0}
            className="size-12 shrink-0 rounded-full"
            onClick={() => setStep({ kind: 'teach', index: step.index - 1 })}
          >
            <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </Button>
          <Button
            className={cn(bigButton, 'flex-1')}
            onClick={() => setStep(last ? { kind: 'practice' } : { kind: 'teach', index: step.index + 1 })}
          >
            {last ? `Practise these ${items.length}` : 'Next'}
            {!last && <ChevronRight className="size-5" strokeWidth={2.5} aria-hidden="true" />}
          </Button>
        </div>
      </main>
    )
  }

  if (step.kind === 'practice')
    return (
      <main className={wide}>
        <h1 className="sr-only">Practice</h1>
        <Practice
          key={round}
          questions={lessonQuestions(items, course, seeded(base + round))}
          onFinish={() => {
            update((p) => ({
              ...p,
              items: learnAll(
                p.items,
                items.map((i) => i.id),
                Date.now(),
              ),
            }))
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
      <Card className="items-center gap-3 rounded-3xl px-5 py-5 text-center">
        <h1 ref={heading} tabIndex={-1} className="text-[22px] font-extrabold text-balance outline-none">
          You learned {items.length} grammar {items.length === 1 ? 'pattern' : 'patterns'}
        </h1>
        <ul className="flex flex-wrap justify-center gap-2">
          {items.map((i, n) => (
            <li
              key={i.id}
              lang="ja"
              className="animate-pop rounded-xl bg-secondary px-3 py-1.5 font-jp text-lg"
              style={{ animationDelay: `${n * 60}ms` }}
            >
              {i.pattern.pattern}
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-muted-foreground">They'll come back for review when they're due.</p>
      </Card>
      <Card className="rounded-3xl px-5 py-5">
        <ProgressMeter done={learned} from={learned - items.length} total={total} text={`${level} grammar patterns learned`} />
      </Card>
      <div className="mt-auto grid gap-2 pt-2">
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
          <Link to="/">Done for today</Link>
        </Button>
      </div>
    </main>
  )
}

/** Shows the lesson once the grammar patterns have loaded. */
export default function Grammar({ seed }: { seed?: number }) {
  const all = useGrammar(true)
  return all ? <GrammarPage seed={seed} /> : null
}
