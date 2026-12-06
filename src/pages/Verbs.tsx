import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Deck } from '@/components/learn/Deck'
import { ItemTile } from '@/components/learn/ItemTile'
import { Practice } from '@/components/learn/Practice'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { VerbFormCard, type VerbCardKind } from '@/components/learn/VerbFormCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Celebration, celebrationFor } from '@/components/learn/Celebration'
import { SessionHeader } from '@/components/learn/SessionHeader'
import { seeded } from '@/learn/random'
import { learnAll } from '@/learn/schedule'
import { FORMS, formId, formsLearned, nextForm, type VerbForm } from '@/learn/verbs'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const wide = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'

type Step = { kind: 'teach'; index: number } | { kind: 'practice' } | { kind: 'done' }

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
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (step.kind === 'done') heading.current?.focus()
  }, [step.kind])

  if (!form)
    return (
      <main className={wide}>
        <h1 className="sr-only">Verb forms</h1>
        <Card className="rounded-3xl px-5 py-5 text-center">
          <p className="text-base font-bold">You've learned all {FORMS.length} verb forms. They'll keep coming back in reviews.</p>
        </Card>
        <Button asChild variant="secondary" className={bigButton}>
          <Link to="/">Done</Link>
        </Button>
      </main>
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
            {last ? 'Practise it' : 'Next'}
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
          questions={form.practice(seeded(base + round))}
          onFinish={() => {
            update((p) => ({ ...p, items: learnAll(p.items, [formId(form.key)], Date.now()) }))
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
        <h1 ref={heading} tabIndex={-1} className="text-[22px] font-extrabold text-balance outline-none">
          You learned the {form.name}
        </h1>
        <div className="my-1 animate-pop">
          <ItemTile text={form.ending} level={1} className="h-14 min-w-14 px-3 text-[22px]" />
        </div>
        <p className="text-[13px] text-muted-foreground">It'll come back for review when it's due.</p>
      </Card>
      <Card className="rounded-3xl px-5 py-5">
        <ProgressMeter done={learned} from={learned - 1} total={FORMS.length} text="verb forms learned" />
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
          <Link to="/">Done for today</Link>
        </Button>
      </div>
    </main>
  )
}
