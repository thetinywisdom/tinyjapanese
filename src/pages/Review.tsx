import { Leaf } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { entranceDelay } from '@/components/learn/ItemRow'
import { ItemTile, TILE_STATES } from '@/components/learn/ItemTile'
import { Practice } from '@/components/learn/Practice'
import { Pieces } from '@/components/learn/Ruby'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import course from '@/content/course'
import { itemFurigana, itemText } from '@/learn/describe'
import { courseItem, reviewQuestions, type LessonItem } from '@/learn/lesson'
import type { Question } from '@/learn/questions'
import { seeded } from '@/learn/random'
import { fillLevel, itemState, pickRound, reviewItem } from '@/learn/schedule'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const column = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

/** When the nth tile mastered this round starts: once the screen has settled, then one after another. */
const masterDelay = (n: number) => 300 + entranceDelay(n) * 3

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
  const items = picked.map((p) => courseItem(course, p.id)!)
  return { items, before: picked, questions: items.flatMap((item, i) => reviewQuestions(item, picked[i], course, rng)) }
}

function ReviewPage({ seed }: { seed?: number }) {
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
        <Card className="animate-rise items-center gap-3 rounded-3xl px-5 py-7 text-center">
          <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
            <Leaf className="size-7" strokeWidth={2} />
          </span>
          <p className="text-2xl font-bold">You're all caught up</p>
        </Card>
        {/* Nothing left to do: settled, plus one way forward (design system, tone by moment). */}
        <div className="mt-auto grid gap-2 pt-2 sm:mt-0">
          <Button asChild className={bigButton}>
            <Link to="/learn">Start lesson</Link>
          </Button>
          <Button asChild variant="secondary" className={bigButton}>
            <Link to="/">Back to home</Link>
          </Button>
        </div>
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
          leaveNote="Everything you've answered so far is already saved."
          onItemDone={(id, firstTry) =>
            update((p) => (p.items[id] ? { ...p, items: { ...p.items, [id]: reviewItem(p.items[id], firstTry, Date.now()) } } : p))
          }
          onFinish={() => setFinished(true)}
        />
      </main>
    )
  }

  const another = makeRound(progress, base + count + 1)
  const results = round.items.map((item, i) => {
    const before = round.before[i]
    const after = progress.items[item.id] ?? before
    return { item, after, mastered: itemState(before) !== 'known' && itemState(after) === 'known', from: fillLevel(before) }
  })
  const mastered = results.filter((r) => r.mastered)
  return (
    <main className={`${column} justify-center`}>
      <Card className="items-center gap-2 rounded-3xl px-5 py-5 text-center">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
          Round done
        </h1>
        <ul aria-label="This round" className="my-1 flex flex-wrap justify-center gap-1.5">
          {results.map(({ item, after, mastered: now, from }) => {
            return (
              <li key={item.id}>
                <ItemTile
                  text={itemText(item)}
                  furigana={itemFurigana(item)}
                  level={fillLevel(after)}
                  label={`${itemText(item)}, ${TILE_STATES[itemState(after)].label}`}
                  // Mastered tiles go one after another, once the screen has settled.
                  effect={now ? { kind: 'master', from, delay: masterDelay(mastered.findIndex((m) => m.item === item)) } : undefined}
                  className={cn('h-14 text-xl leading-9 whitespace-nowrap', [...itemText(item)].length === 1 ? 'w-14' : 'min-w-14 px-3')}
                />
              </li>
            )
          })}
        </ul>
        {mastered.length > 0 && (
          // Arrives as the last mastered tile pops, 300ms into its run.
          <p className="animate-rise text-base font-bold" style={{ animationDelay: `${masterDelay(mastered.length - 1) + 300}ms` }}>
            Now mastered:{' '}
            <span lang="ja" className="font-jp text-xl">
              {mastered.map((m, i) => {
                const f = itemFurigana(m.item)
                return (
                  <span key={m.item.id}>
                    {i > 0 && ' '}
                    {f ? <Pieces text={f} /> : itemText(m.item)}
                  </span>
                )
              })}
            </span>
          </p>
        )}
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

export default function Review({ seed }: { seed?: number }) {
  return (
    <LevelGate>
      <ReviewPage seed={seed} />
    </LevelGate>
  )
}
