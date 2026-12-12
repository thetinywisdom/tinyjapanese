import { Leaf } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Practice } from '@/components/learn/Practice'
import { ROUND_LEAVE, ROUND_WHAT } from '@/components/learn/practice-state'
import { RoundDone } from '@/components/learn/RoundDone'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PracticeSheet } from './practice/PracticeSheet'
import course from '@/content/course'
import { practiceVerbs } from '@/learn/counts'
import { courseItem, reviewQuestions, type LessonItem } from '@/learn/lesson'
import type { Question } from '@/learn/questions'
import { seeded } from '@/learn/random'
import { pickRound, reviewItem } from '@/learn/schedule'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { BottomBar } from '@/components/BottomBar'

const column = 'mx-auto flex min-h-[calc(100dvh-1rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

interface Round {
  items: LessonItem[]
  questions: Question[]
  /** Each item as it was before the round, to tell what this round made well known. */
  before: ItemProgress[]
}

/** The ready items most at risk, each asked as one block: its meaning and one reading. */
function makeRound(progress: Progress, seed: number): Round | null {
  const known = Object.values(progress.items).filter((i) => courseItem(course, i.id))
  const picked = pickRound(known, Date.now())
  if (!picked.length) return null
  const rng = seeded(seed)
  const verbs = practiceVerbs(course, progress)
  const items = picked.map((p) => courseItem(course, p.id)!)
  return { items, before: picked, questions: items.flatMap((item, i) => reviewQuestions(item, picked[i], course, rng, (id) => id in progress.items, verbs)) }
}

function ReviewPage({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const [base] = useState(() => seed ?? Date.now())
  const [count, setCount] = useState(0)
  const [round, setRound] = useState(() => makeRound(progress, base))
  const [finished, setFinished] = useState(false)
  const [practicing, setPracticing] = useState(false)

  if (!round) {
    // Nothing left to do: settled, plus one way forward and the way back (design system, empty state).
    return (
      <EmptyState
        icon={Leaf}
        title="You’ve reviewed everything for now."
        titleAs="p"
        // The same way forward as the Today card when nothing is ready: practice anyway.
        actions={[
          { onClick: () => setPracticing(true), label: 'Practice anyway', primary: true },
          { to: '/learn', label: 'Start lesson' },
          { to: '/', label: 'Back to Today' },
        ]}
      >
        <h1 className="sr-only">Review</h1>
        <PracticeSheet open={practicing} onOpenChange={setPracticing} />
      </EmptyState>
    )
  }

  if (!finished) {
    return (
      <main className={column}>
        <h1 className="sr-only">Review</h1>
        <Practice
          key={count}
          questions={round.questions}
          title="Review"
          leaveNote={ROUND_LEAVE}
          leaveWhat={ROUND_WHAT}
          onItemDone={(id, firstTry) =>
            update((p) => (p.items[id] ? { ...p, items: { ...p.items, [id]: reviewItem(p.items[id], firstTry, Date.now()) } } : p))
          }
          onFinish={() => setFinished(true)}
        />
      </main>
    )
  }

  const another = makeRound(progress, base + count + 1)
  return (
    <main className={`${column} justify-center`}>
      <RoundDone items={round.items} before={round.before} progress={progress} />
      <BottomBar>
        {another && (
          <Button
            className={bigButton}
            onClick={() => {
              setRound(another)
              setCount((c) => c + 1)
              setFinished(false)
            }}
          >
            Another round
          </Button>
        )}
        <Button asChild variant="secondary" className={bigButton}>
          <Link to="/">Done</Link>
        </Button>
      </BottomBar>
    </main>
  )
}

export default function Review({ seed }: { seed?: number }) {
  return (
    <LevelGate>
      <ReviewPage seed={seed} />
    </LevelGate>
  )
}
