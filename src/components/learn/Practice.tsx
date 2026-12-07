import { useEffect, useReducer, useRef } from 'react'
import type { Question } from '@/learn/questions'
import { HowItWorks } from './HowItWorks'
import { MeaningQuestionView } from './MeaningQuestionView'
import { firstTry, practiceReducer, startPractice, type PracticeState } from './practice-state'
import { ReadingQuestionView } from './ReadingQuestionView'
import { SessionHeader } from './SessionHeader'

const LESSON_LEAVE = "This lesson is saved when its practice ends. Leave now and it'll be here next time."
const LESSON_WHAT = { title: 'Leave this lesson?', stay: 'Keep going', leave: 'Leave lesson' }


/** Asks each question in turn. A missed question explains itself and comes back at the end. */
export function Practice({
  questions,
  onFinish,
  onItemDone,
  leaveNote = LESSON_LEAVE,
  leaveWhat = LESSON_WHAT,
  title = 'Practice',
  onLookAgain,
  resume,
}: {
  questions: Question[]
  onFinish: (firstTry: Record<string, boolean>) => void
  /** Called once per item, when its last question is answered right. */
  onItemDone?: (itemId: string, firstTry: boolean) => void
  /** What leaving halfway means, asked before going home. */
  leaveNote?: string
  /** The leave dialog's words: a lesson's by default. */
  leaveWhat?: { title: string; stay: string; leave: string }
  /** The header's title: what kind of round this is. */
  title?: string
  /** Back to what was taught, from the leave question, with the practice so far to pick up again. */
  onLookAgain?: (sofar: PracticeState) => void
  /** A practice paused by onLookAgain, to carry on where it was. */
  resume?: PracticeState
}) {
  const [state, dispatch] = useReducer(practiceReducer, questions, (q) => resume ?? startPractice(q))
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
      <SessionHeader
        title={title}
        pos={pos}
        total={queue.length}
        value={((pos + (phase.kind === 'right' ? 1 : 0)) / queue.length) * 100}
        label="Practice progress"
        confirm={leaveNote}
        leaveBack={onLookAgain ? { label: 'Look at them again', onClick: () => onLookAgain(state) } : undefined}
        leaveWhat={leaveWhat}
      />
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
