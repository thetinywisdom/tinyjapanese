import { ChevronLeft, ChevronRight, Leaf } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Deck } from '@/components/learn/Deck'
import { ItemTile } from '@/components/learn/ItemTile'
import { Practice } from '@/components/learn/Practice'
import type { PracticeState } from '@/components/learn/practice-state'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { VerbFormCard, type VerbCardKind } from '@/components/learn/VerbFormCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Celebration, celebrationFor } from '@/components/learn/Celebration'
import { SessionHeader } from '@/components/learn/SessionHeader'
import { seeded } from '@/learn/random'
import { learnAll } from '@/learn/schedule'
import { exceptionId, exceptionsOf, FORMS, formId, formsLearned, lessonPractice, nextForm, type VerbForm } from '@/learn/verbs'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const wide = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

type Step = { kind: 'teach'; index: number } | { kind: 'ready' } | { kind: 'practice' } | { kind: 'done' }

/** The first lesson starts with what the three kinds of verbs are. */
const cardsFor = (f: VerbForm): VerbCardKind[] => [...(f.key === FORMS[0].key ? (['intro'] as const) : []), 'ru', 'u', 'irregular']
const CARD_NAMES = { intro: 'Three kinds of verbs', ru: 'ru-verbs', u: 'u-verbs', irregular: 'する and 来る' }

/**
 * A verb form lesson: how ru-verbs, u-verbs and the two irregular verbs make one form,
 * then a practice making it. The form is saved as learned when the practice ends.
 */
export default function Verbs({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const [form, setForm] = useState(() => nextForm(progress))
  const [step, setStep] = useState<Step>({ kind: 'teach', index: 0 })
  const [base] = useState(() => seed ?? Date.now())
  const [round, setRound] = useState(0)
  /** A practice paused to look at the lesson again, picked up where it was. */
  const [paused, setPaused] = useState<PracticeState | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (step.kind === 'done' || step.kind === 'ready') heading.current?.focus()
  }, [step.kind])

  if (!form)
    return (
      <EmptyState icon={Leaf} title="You've learned every verb form" actions={[
          { to: '/review', label: 'Review', primary: true },
          { to: '/', label: 'Back to Today' },
        ]} />
    )

  if (step.kind === 'teach') {
    const cards = cardsFor(form)
    const last = step.index === cards.length - 1
    return (
      <main className={wide}>
        <SessionHeader heading title={<>Learn the {form.name}</>} pos={step.index} total={cards.length} label="Lesson progress" />
        <p role="status" className="sr-only">
          Card {step.index + 1} of {cards.length}: {CARD_NAMES[cards[step.index]]}
        </p>
        <Deck index={step.index} total={cards.length} render={(i) => <VerbFormCard form={form} kind={cards[i]} />} />
        <div className="mt-auto flex gap-3 pt-2">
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
            onClick={() => setStep(last ? { kind: 'ready' } : { kind: 'teach', index: step.index + 1 })}
          >
            {last ? 'Practice it' : 'Next'}
            {!last && <ChevronRight className="size-5" strokeWidth={2.5} aria-hidden="true" />}
          </Button>
        </div>
      </main>
    )
  }

  if (step.kind === 'ready') {
    const cards = cardsFor(form)
    return (
      <main className={wide}>
        <SessionHeader title={<>Learn the {form.name}</>} value={100} label="Lesson progress" />
        <Card className="items-center gap-3 rounded-3xl px-5 py-6 text-center">
          <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
            Time to practice
          </h1>
          <div className="my-1 animate-rise [animation-delay:60ms]">
            <ItemTile text={form.ending} level={0} className="h-11 min-w-11 px-3 text-xl" />
          </div>
          <p className="max-w-[34ch] animate-rise text-base text-muted-foreground [animation-delay:300ms]">Type each verb in the {form.name}.</p>
        </Card>
        <div className="mt-auto flex gap-3 pt-2">
          <Button
            variant="secondary"
            aria-label="Back"
            className="size-12 shrink-0 rounded-full"
            onClick={() => setStep({ kind: 'teach', index: cards.length - 1 })}
          >
            <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </Button>
          <Button className={cn(bigButton, 'flex-1')} onClick={() => setStep({ kind: 'practice' })}>
            {paused ? 'Back to practice' : 'Start practice'}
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
          questions={lessonPractice(form, seeded(base + round))}
          resume={paused ?? undefined}
          onLookAgain={(sofar) => {
            setPaused(sofar)
            setStep({ kind: 'teach', index: cardsFor(form).length - 1 })
          }}
          onFinish={() => {
            update((p) => ({ ...p, items: learnAll(p.items, [formId(form.key), ...exceptionsOf(form.key).map((e) => exceptionId(e.key))], Date.now()) }))
            setPaused(null)
            setStep({ kind: 'done' })
          }}
        />
      </main>
    )

  const learned = formsLearned(progress)
  const upcoming = nextForm(progress)
  return (
    <main className={`${wide} justify-center`}>
      {/* The lesson's small win: a cheer and one of ten celebrations, taking turns lesson by lesson. */}
      <Card className="relative items-center gap-2 overflow-visible rounded-3xl px-5 py-5 text-center">
        <Celebration kind={celebrationFor(base + round)} seed={base + round} />
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-balance outline-none">
          You learned the {form.name}
        </h1>
        <div className="my-1 animate-pop">
          <ItemTile text={form.ending} level={1} className="h-11 min-w-11 px-3 text-xl" />
        </div>
      </Card>
      <Card className="rounded-3xl px-5 py-5">
        <ProgressMeter done={learned} from={learned - 1} total={FORMS.length} text="Verb forms" />
      </Card>
      <div className="mt-auto grid gap-2 pt-2">
        {upcoming && (
          <Button
            className={bigButton}
            onClick={() => {
              setForm(upcoming)
              setRound((r) => r + 1)
              setStep({ kind: 'teach', index: 0 })
            }}
          >
            Learn the {upcoming.name}
          </Button>
        )}
        <Button asChild variant="secondary" className={bigButton}>
          <Link to="/">Done</Link>
        </Button>
      </div>
    </main>
  )
}
