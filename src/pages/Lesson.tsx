import { ChevronRight, Leaf, PencilLine } from 'lucide-react'
import { BottomBar } from '@/components/BottomBar'
import { StepBack } from '@/components/StepBack'
import { EmptyState } from '@/components/EmptyState'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Practice } from '@/components/learn/Practice'
import type { PracticeState } from '@/components/learn/practice-state'
import { Deck } from '@/components/learn/Deck'
import { ReportMistake } from '@/components/learn/ReportMistake'
import { ItemRow } from '@/components/learn/ItemRow'
import { KanaCard } from '@/components/learn/KanaCard'
import { ProgressMeter } from '@/components/learn/ProgressMeter'
import { TeachCard } from '@/components/learn/TeachCard'
import { WordCard } from '@/components/learn/WordCard'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Celebration, celebrationFor } from '@/components/learn/Celebration'
import { SessionHeader } from '@/components/learn/SessionHeader'
import course from '@/content/course'
import { counts, currentLevel, practiceVerbs } from '@/learn/counts'
import { describeItems, itemText } from '@/learn/describe'
import { lessonQuestions, nextLesson, type LessonItem } from '@/learn/lesson'
import type { Question } from '@/learn/questions'
import { seeded } from '@/learn/random'
import { fillLevel, learnAll } from '@/learn/schedule'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

type Step = { kind: 'teach'; index: number } | { kind: 'ready' } | { kind: 'practice'; questions: Question[] } | { kind: 'done' }

// On phones the action sits at the bottom of the screen; on wider screens it follows the card.
const wide = 'mx-auto flex min-h-[calc(100dvh-1rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'
/** A card as a screen reader hears it: the kanji or word, then its meaning. */
const cardName = (it: LessonItem) =>
  it.kind === 'kanji'
    ? `${it.kanji.char}, ${it.kanji.meaning}`
    : it.kind === 'kana'
      ? `${it.kana.char}, ${it.kana.romaji}`
      : it.kind === 'form'
        ? `the ${it.form.name}`
        : it.kind === 'exception'
          ? `${it.exception.verb.word}, ${it.exception.verb.meaning}`
        : it.kind === 'grammar'
          ? `${it.pattern.pattern}, ${it.pattern.meaning}`
          : `${it.word.word}, ${it.word.meaning}`

/**
 * A lesson: a teach card per item, then a practice of all of them. Items are
 * saved as learned only when the practice ends, so leaving halfway keeps
 * nothing and the same lesson is offered next time.
 */
function LessonPage({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const [items, setItems] = useState<LessonItem[]>(() => nextLesson(course, progress))
  const [step, setStep] = useState<Step>({ kind: 'teach', index: 0 })
  const [base] = useState(() => seed ?? Date.now())
  const [round, setRound] = useState(0)
  /** A practice paused to look at the lesson again, picked up where it was. */
  const [paused, setPaused] = useState<{ questions: Question[]; sofar: PracticeState } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  // The break between learning and practicing, and the lesson’s end, each start with their heading.
  useEffect(() => {
    if (step.kind === 'done' || step.kind === 'ready') heading.current?.focus()
  }, [step.kind])

  if (!items.length) {
    return (
      <EmptyState icon={Leaf} title="You’ve learned every kanji and word" note="Review keeps them fresh." actions={[
          { to: '/review', label: 'Review', primary: true },
          { to: '/', label: 'Back to Today' },
        ]} />
    )
  }

  // The session says what it teaches: "Learn kana", "Learn N5 kanji".
  const firstKanji = items.find((i) => i.kind === 'kanji')
  const title = items[0].kind === 'kana' ? 'Learn kana' : `Learn ${firstKanji?.kind === 'kanji' ? firstKanji.kanji.level : currentLevel(course, progress)} kanji`

  if (step.kind === 'teach') {
    const last = step.index === items.length - 1
    return (
      <main className={wide}>
        <SessionHeader heading title={title} pos={step.index} total={items.length} label="Lesson progress" />
        {/* Next keeps focus on the button, so the new card is announced here. */}
        <p role="status" className="sr-only">
          Step {step.index + 1} of {items.length}: {cardName(items[step.index])}
        </p>
        <Deck
          index={step.index}
          total={items.length}
          corner={<ReportMistake text={itemText(items[step.index])} id={items[step.index].id} />}
          render={(i, fresh) => {
            const it = items[i]
            return it.kind === 'kanji' ? (
              <TeachCard kanji={it.kanji} fresh={fresh} />
            ) : it.kind === 'kana' ? (
              <KanaCard kana={it.kana} fresh={fresh} />
            ) : it.kind === 'word' ? (
              <WordCard word={it.word} />
            ) : null
          }}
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

  if (step.kind === 'ready') {
    return (
      <main className={wide}>
        <SessionHeader title={title} value={100} label="Lesson progress" />
        <Card className="items-center gap-3 rounded-3xl px-5 py-6 text-center">
          <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
            Time to practice
          </h1>
          <ItemRow items={items} entrance="rise" delay={60} className="w-full" />
          {/* After the tiles, so the screen builds top to bottom. */}
          <p className="max-w-[34ch] animate-rise text-base text-muted-foreground [animation-delay:300ms]">
            {items[0].kind === 'kana' ? 'Type each sound and pick each kana.' : 'Type each reading and pick each meaning.'}
          </p>
        </Card>
        {/* Back goes to the last card, for one more look before practicing. */}
        <BottomBar row>
          <StepBack label="Read the steps again" onClick={() => setStep({ kind: 'teach', index: items.length - 1 })} />
          <Button
            className={cn(bigButton, 'flex-1')}
            onClick={() => setStep({ kind: 'practice', questions: paused?.questions ?? lessonQuestions(items, course, seeded(base + round), practiceVerbs(course, progress)) })}
          >
            {paused ? 'Back to practice' : 'Start practice'}
          </Button>
        </BottomBar>
      </main>
    )
  }

  if (step.kind === 'practice') {
    return (
      <main className={wide}>
        <h1 className="sr-only">Practice</h1>
        <Practice
          questions={step.questions}
          resume={paused?.sofar}
          onLookAgain={(sofar) => {
            setPaused({ questions: step.questions, sofar })
            setStep({ kind: 'teach', index: items.length - 1 })
          }}
          onFinish={() => {
            const now = Date.now()
            update((p) => ({
              ...p,
              items: learnAll(
                p.items,
                items.map((i) => i.id),
                now,
              ),
            }))
            setPaused(null)
            setStep({ kind: 'done' })
          }}
        />
      </main>
    )
  }

  const upcoming = nextLesson(course, progress)
  const lastKanji = [...items].reverse().find((i) => i.kind === 'kanji')
  const level = lastKanji?.kind === 'kanji' ? lastKanji.kanji.level : currentLevel(course, progress)
  const { kanjiLearned, kanjiTotal, kanaLearned, kanaTotal } = counts(course, progress, level)
  const kana = items[0].kind === 'kana'
  // Kanji and kana have strokes to practice; words are made of them.
  const written = items.flatMap((i) => (i.kind === 'kanji' ? [i.kanji.char] : i.kind === 'kana' ? [i.kana.char] : []))
  return (
    <main className={`${wide} justify-center`}>
      {/* The lesson’s small win: a cheer and one of ten celebrations, taking turns lesson by lesson. */}
      <Card className="relative items-center gap-2 overflow-visible rounded-3xl px-5 py-5 text-center">
        <Celebration kind={celebrationFor(base + round)} seed={base + round} />
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-balance outline-none">
          You learned {describeItems(items)}
        </h1>
        <ItemRow items={items} levelOf={(i) => fillLevel(progress.items[i.id])} entrance="pop" className="my-1 w-full" />
        {written.length > 0 && (
          <Button asChild variant="ghost" className="h-11 rounded-full text-base font-medium text-muted-foreground">
            <Link to={`/write?c=${encodeURIComponent(written.join(''))}`}>
              <PencilLine aria-hidden="true" />
              Practice writing them
            </Link>
          </Button>
        )}
      </Card>
      <Card className="rounded-3xl px-5 py-5">
        {kana ? (
          <ProgressMeter done={kanaLearned} from={kanaLearned - items.length} total={kanaTotal} text="Kana" />
        ) : (
          <ProgressMeter
            done={kanjiLearned}
            from={kanjiLearned - items.filter((i) => i.kind === 'kanji').length}
            total={kanjiTotal}
            text={`${level} kanji`}
          />
        )}
      </Card>
      <BottomBar>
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

export default function Lesson({ seed }: { seed?: number }) {
  return (
    <LevelGate>
      <LessonPage seed={seed} />
    </LevelGate>
  )
}
