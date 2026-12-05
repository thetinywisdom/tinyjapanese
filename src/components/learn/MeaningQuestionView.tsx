import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { KanaPickQuestion, MeaningQuestion } from '@/learn/questions'
import { cn } from '@/lib/utils'
import type { Phase } from './practice-state'
import { CheckBadge, STREAK_FROM } from './RightMark'
import { Pieces } from './Ruby'

export function MeaningQuestionView({
  question: q,
  phase,
  onPick,
  onNext,
}: {
  question: MeaningQuestion | KanaPickQuestion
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

  return (
    <div className="flex flex-1 flex-col gap-3">
      <Card ref={card} tabIndex={-1} className="items-center gap-2 rounded-3xl px-5 py-5 text-center outline-none">
        {kana ? (
          <>
            <p id={`${q.itemId}-prompt`} className="sr-only">
              Which one is {q.romaji}?
            </p>
            <p aria-hidden="true" className="text-[13px] text-muted-foreground">
              Which one is
            </p>
            <p aria-hidden="true" className="my-2 text-[56px] leading-none font-extrabold">
              {q.romaji}
            </p>
          </>
        ) : (
          <>
            <p id={`${q.itemId}-prompt`} className="text-[13px] text-muted-foreground">
              What does it mean?
            </p>
            <p
              id={`${q.itemId}-text`}
              lang="ja"
              className={cn('my-2 font-jp leading-none', [...q.prompt].length > 2 ? 'text-[56px]' : 'text-[96px]')}
            >
              {q.furigana ? <Pieces text={q.furigana} /> : q.prompt}
            </p>
          </>
        )}
      </Card>
      <ul
        aria-labelledby={kana ? `${q.itemId}-prompt` : `${q.itemId}-prompt ${q.itemId}-text`}
        className={cn('grid gap-2', kana && 'grid-cols-2')}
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
                lang={kana ? 'ja' : undefined}
                className={cn(
                  'h-auto min-h-12 w-full justify-start rounded-2xl bg-card px-4 py-2 text-left text-[15px] font-semibold whitespace-normal',
                  kana && 'relative h-20 justify-center font-jp text-[36px] font-normal',
                  chosen && 'border-2 border-correct disabled:opacity-100',
                )}
              >
                {c}
                {chosen && <CheckBadge className={kana ? 'absolute end-2 top-2 size-6' : 'ms-auto size-6'} />}
              </Button>
            </li>
          )
        })}
      </ul>
      {/* The check on the choice says it; a screen reader hears it here. */}
      <p role="status" className="sr-only">
        {right ? `Right${phase.streak >= STREAK_FROM ? `, ${phase.streak} in a row` : ''}` : ''}
      </p>
      {right && (
        <div className="mt-auto pt-2">
          <Button ref={next} type="button" onClick={onNext} className="h-12 w-full rounded-full text-[15px] font-bold">
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
