import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { GrammarBlankQuestion } from '@/learn/grammar'
import type { KanaPickQuestion, MeaningQuestion } from '@/learn/questions'
import { cn } from '@/lib/utils'
import type { Phase } from './practice-state'
import { CheckBadge, STREAK_FROM } from './RightMark'
import { StreakBadge } from './StreakBadge'
import { Pieces } from './Ruby'
import { BottomBar } from '@/components/BottomBar'

export function MeaningQuestionView({
  question: q,
  phase,
  onPick,
  onNext,
}: {
  question: MeaningQuestion | KanaPickQuestion | GrammarBlankQuestion
  phase: Phase
  onPick: (choice: string) => void
  onNext: () => void
}) {
  const card = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const right = phase.kind === 'right'
  // Focus starts on the question, not on a choice: an extra or held-down Enter from the last
  // question must never pick an answer the learner didn't choose.
  useEffect(() => card.current?.focus(), [])
  useEffect(() => {
    if (right) next.current?.focus()
  }, [right])
  const kana = q.type === 'kana-pick'
  const blank = q.type === 'grammar-blank'
  const text = (f: GrammarBlankQuestion['before']) => f.map(([t]) => t).join('')

  return (
    // Each new question arrives with the house's smallest entrance: seen many times a lesson, so 150ms and 4px.
    <div className="flex flex-1 animate-rise-sm flex-col gap-3">
      <Card ref={card} tabIndex={-1} className="items-center gap-2 rounded-3xl px-5 py-5 text-center outline-none">
        {q.type === 'grammar-blank' ? (
          <>
            <p id={`${q.itemId}-prompt`} className="text-xl font-bold text-foreground">
              Fill the gap
            </p>
            <p id={`${q.itemId}-text`} className="sr-only">
              {text(q.before)}, gap, {text(q.after)}. {q.en}
            </p>
            {/* The gap sits in the sentence; a right answer fills it. */}
            <p aria-hidden="true" lang="ja" className="my-1 font-jp text-2xl leading-[2]">
              <Pieces text={q.before} />
              <span
                className={cn(
                  'mx-1 inline-block min-w-16 border-b-2 px-1 text-center leading-[1.25]',
                  right ? 'animate-rise-sm border-mastered-edge font-bold text-primary' : 'border-muted-foreground',
                )}
              >
                {right ? q.answer : '\u00a0'}
              </span>
              <Pieces text={q.after} />
            </p>
            <p aria-hidden="true" className="text-base text-muted-foreground">
              {q.en}
            </p>
          </>
        ) : kana ? (
          <>
            <p id={`${q.itemId}-prompt`} className="sr-only">
              Which one is {q.romaji}?
            </p>
            <p aria-hidden="true" className="text-xl font-bold text-foreground">
              Which one is
            </p>
            <p aria-hidden="true" className="my-2 text-[56px] leading-none font-bold">
              {q.romaji}
            </p>
          </>
        ) : (
          <>
            <p id={`${q.itemId}-prompt`} className="text-xl font-bold text-foreground">
              What does it mean?
            </p>
            <p
              id={`${q.itemId}-text`}
              lang="ja"
              className={cn(
                'my-2 font-jp leading-none',
                [...q.prompt].length > 5 ? 'text-[40px] leading-tight' : [...q.prompt].length > 2 ? 'text-[56px]' : 'text-[96px]',
              )}
            >
              {q.furigana ? <Pieces text={q.furigana} /> : q.prompt}
            </p>
          </>
        )}
      </Card>
      <ul
        aria-labelledby={kana ? `${q.itemId}-prompt` : `${q.itemId}-prompt ${q.itemId}-text`}
        className={cn('grid gap-2', (kana || blank) && 'grid-cols-2')}
      >
        {q.choices.map((c) => {
          const chosen = right && c === phase.picked
          return (
            <li key={c}>
              <Button
                type="button"
                variant="outline"
                disabled={right}
                onClick={() => onPick(c)}
                lang={kana || blank ? 'ja' : undefined}
                className={cn(
                  'h-auto min-h-12 w-full justify-start rounded-2xl bg-card px-4 py-2 text-left text-base font-semibold whitespace-normal',
                  kana && 'relative h-20 justify-center font-jp text-[40px] font-normal',
                  blank && 'relative min-h-14 justify-center text-center font-jp text-xl font-normal',
                  chosen && 'border-2 border-mastered-edge disabled:opacity-100',
                )}
              >
                {c}
                {chosen && <CheckBadge className={kana || blank ? 'absolute end-2 top-2 size-6' : 'ms-auto size-6'} />}
              </Button>
            </li>
          )
        })}
      </ul>
      {/* The check on the choice says it; a screen reader hears it here. */}
      <p role="status" className="sr-only">
        {right ? `Right${phase.streak >= STREAK_FROM ? `, ${phase.streak} in a row` : ''}` : ''}
      </p>
      {right && phase.streak >= STREAK_FROM && <StreakBadge streak={phase.streak} className="self-center" />}
      {right && (
        // Next arrives with the check, so the way on is tied to the right answer.
        <BottomBar className="animate-rise-sm">
          <Button ref={next} type="button" onClick={onNext} className="h-13 w-full rounded-full text-base font-bold">
            Next
          </Button>
        </BottomBar>
      )}
    </div>
  )
}
