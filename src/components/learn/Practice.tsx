import { useEffect, useReducer, useRef } from 'react'
import { Progress } from '@/components/ui/progress'
import type { Question } from '@/learn/questions'
import { HowItWorks } from './HowItWorks'
import { MeaningQuestionView } from './MeaningQuestionView'
import { firstTry, practiceReducer, startPractice } from './practice-state'
import { ReadingQuestionView } from './ReadingQuestionView'

/** Asks each question in turn. A missed question explains itself and comes back at the end. */
export function Practice({
  questions,
  onFinish,
  onItemDone,
}: {
  questions: Question[]
  onFinish: (firstTry: Record<string, boolean>) => void
  /** Called once per item, when its last question is answered right. */
  onItemDone?: (itemId: string, firstTry: boolean) => void
}) {
  const [state, dispatch] = useReducer(practiceReducer, questions, startPractice)
  const { queue, pos, phase, done } = state
  const reported = useRef(new Set<string>())

  useEffect(() => {
    if (phase.kind !== 'right') return
    const id = queue[pos].itemId
    if (reported.current.has(id) || queue.slice(pos + 1).some((q) => q.itemId === id)) return
    reported.current.add(id)
    onItemDone?.(id, !state.missed.includes(id))
    // Runs when a question is answered right; the other values belong to that same state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, phase.kind])

  useEffect(() => {
    if (done) onFinish(firstTry(state))
    // onFinish runs once, when the last question is answered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  if (done) return null
  const q = queue[pos]
  const next = () => dispatch({ type: 'next' })

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between text-[15px] font-extrabold">
        <span>Practice</span>
        <span className="text-sm font-semibold text-muted-foreground">
          {pos + 1} of {queue.length}
        </span>
      </div>
      <Progress value={((pos + (phase.kind === 'right' ? 1 : 0)) / queue.length) * 100} aria-label="Practice progress" className="h-1" />
      {phase.kind === 'how' ? (
        <HowItWorks key={`how-${pos}`} question={q} typed={phase.typed} picked={phase.picked} close={phase.close} onContinue={next} />
      ) : q.type === 'meaning' || q.type === 'kana-pick' || q.type === 'grammar-blank' ? (
        <MeaningQuestionView key={pos} question={q} phase={phase} onPick={(choice) => dispatch({ type: 'pick', choice })} onNext={next} />
      ) : (
        <ReadingQuestionView key={pos} question={q} phase={phase} onSubmit={(text) => dispatch({ type: 'submit', text })} />
      )}
    </div>
  )
}
