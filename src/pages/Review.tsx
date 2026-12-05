import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ItemRow } from '@/components/learn/ItemRow'
import { Practice } from '@/components/learn/Practice'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import course from '@/content/course'
import { courseItem, reviewQuestions, type LessonItem } from '@/learn/lesson'
import type { Question } from '@/learn/questions'
import { seeded } from '@/learn/random'
import { pickRound, reviewItem } from '@/learn/schedule'
import type { Progress } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'

const column = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'

interface Round {
  items: LessonItem[]
  questions: Question[]
}

/** The ready items most at risk, each asked as one block: its meaning and one reading. */
function makeRound(progress: Progress, seed: number): Round | null {
  const known = Object.values(progress.items).filter((i) => courseItem(course, i.id))
  const picked = pickRound(known, Date.now())
  if (!picked.length) return null
  const rng = seeded(seed)
  const items = picked.map((p) => courseItem(course, p.id)!)
  return { items, questions: items.flatMap((item, i) => reviewQuestions(item, picked[i], course, rng)) }
}

export default function Review({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const [base] = useState(() => seed ?? Date.now())
  const [count, setCount] = useState(0)
  const [round, setRound] = useState(() => makeRound(progress, base))
  const [finished, setFinished] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (finished) heading.current?.focus()
  }, [finished])

  if (!round) {
    return (
      <main className={column}>
        <h1 className="sr-only">Review</h1>
        <Card className="rounded-3xl px-5 py-5 text-center">
          <p className="text-base">
            Nothing to review right now. Come back later, or{' '}
            <Link to="/learn" className="font-bold underline underline-offset-4">
              learn something new
            </Link>
            .
          </p>
        </Card>
      </main>
    )
  }

  if (!finished) {
    return (
      <main className={column}>
        <h1 className="sr-only">Review</h1>
        <Practice
          key={count}
          questions={round.questions}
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
      <Card className="items-center gap-2 rounded-3xl px-5 py-5 text-center">
        <h1 ref={heading} tabIndex={-1} className="text-[22px] font-extrabold outline-none">
          Round done
        </h1>
        <ItemRow items={round.items} className="my-1 w-full justify-center [&>li]:flex-none [&>li]:bg-transparent" />
      </Card>
      <div className="mt-auto grid gap-2 pt-2">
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
      </div>
    </main>
  )
}
