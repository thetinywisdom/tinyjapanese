import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LevelGate } from '@/components/LevelGate'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import course from '@/content/course'
import { PASS_MARK, placementStage, STAGE_SIZE, suggestStart, type Stage } from '@/learn/placement'
import { seeded } from '@/learn/random'
import { useProgress } from '@/lib/progress/useProgress'
import { cn } from '@/lib/utils'

const column = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-12 w-full rounded-full text-[15px] font-bold'
/** Kana first, then each kanji level the app teaches, in order. */
const stagesNow = (): Stage[] => ['kana', ...new Set(course.kanji.map((k) => k.level))]
const stageName = (s: Stage) => (s === 'kana' ? 'Kana' : `${s} kanji`)
const startName = (s: Stage) => (s === 'kana' ? 'kana' : `${s} kanji`)

/** "You read 8 of 8 kana, and knew 2 of 8 N5 kanji." */
function summary(results: { stage: Stage; right: number }[]) {
  const parts = results.map((r) =>
    r.stage === 'kana' ? `read ${r.right} of ${STAGE_SIZE} kana` : `knew ${r.right} of ${STAGE_SIZE} ${r.stage} kanji`,
  )
  return `You ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}` : parts[0]}.`
}

/**
 * A short test that suggests where to start: a few kana, then a few kanji of each level,
 * stopping at the first stage the learner doesn't pass. No marks, no right or wrong shown.
 */
function PlacementPage({ seed }: { seed?: number }) {
  const { progress, update } = useProgress()
  const navigate = useNavigate()
  const [stages] = useState(() => {
    const rng = seeded(seed ?? Date.now())
    return stagesNow().map((stage) => ({ stage, questions: placementStage(stage, course, rng) }))
  })
  const [started, setStarted] = useState(false)
  const [at, setAt] = useState({ stage: 0, question: 0 })
  const [results, setResults] = useState<{ stage: Stage; right: number }[]>([])
  const [right, setRight] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const done = results.length > 0 && (results[results.length - 1].right < PASS_MARK || results.length === stages.length)

  useEffect(() => {
    if (done) heading.current?.focus()
  }, [done])

  if (!started)
    return (
      <main className={column}>
        <Card className="gap-3 rounded-3xl px-5 py-5">
          <h1 className="text-[22px] font-extrabold">A short test</h1>
          <p className="text-[15px]">A few kana, then a few kanji, to find a good place to start. It takes about two minutes.</p>
          <p className="text-sm text-muted-foreground">Tap Not sure for anything you don't know. Nothing here counts against you.</p>
        </Card>
        <div className="mt-auto pt-2">
          <Button className={bigButton} onClick={() => setStarted(true)}>
            Start the test
          </Button>
        </div>
      </main>
    )

  if (done) {
    const { start, passedAll } = suggestStart(results)
    return (
      <main className={column}>
        <Card className="gap-3 rounded-3xl px-5 py-5 text-center">
          <h1 ref={heading} tabIndex={-1} className="animate-rise text-[22px] font-extrabold outline-none">
            Start with {startName(start as Stage)}
          </h1>
          <p className="animate-rise text-[15px] [animation-delay:60ms]">{summary(results)}</p>
          {passedAll && (
            <p className="text-sm text-muted-foreground">You know a lot already. Lessons skip anything you've learned as you go.</p>
          )}
        </Card>
        <div className="mt-auto grid gap-2 pt-2">
          <Button
            className={bigButton}
            onClick={() => {
              update((p) => ({ ...p, settings: { ...p.settings, startLevel: start } }))
              navigate('/')
            }}
          >
            Start here
          </Button>
          <Button asChild variant="secondary" className={bigButton}>
            <Link to={progress.settings.startLevel ? '/settings' : '/'}>Choose something else</Link>
          </Button>
        </div>
      </main>
    )
  }

  const { stage, questions } = stages[at.stage]
  const q = questions[at.question]
  const answer = (choice: string | null) => {
    const total = right + (choice === q.answer ? 1 : 0)
    if (at.question + 1 < questions.length) {
      setRight(total)
      setAt({ ...at, question: at.question + 1 })
      return
    }
    setResults((r) => [...r, { stage, right: total }])
    setRight(0)
    if (total >= PASS_MARK && at.stage + 1 < stages.length) setAt({ stage: at.stage + 1, question: 0 })
  }

  return (
    <main className={column}>
      <h1 className="sr-only">A short test</h1>
      <div className="flex items-center justify-between text-[15px] font-extrabold">
        <span>
          {stageName(stage)} · {at.question + 1} of {questions.length}
        </span>
      </div>
      <Progress value={(at.question / questions.length) * 100} aria-label="Test progress" className="h-1" />
      <Card className="items-center gap-2 rounded-3xl px-5 py-5 text-center">
        <p id="placement-prompt" className="text-[13px] text-muted-foreground">
          {stage === 'kana' ? 'What sound is this?' : 'What does it mean?'}
        </p>
        <p lang="ja" className="my-2 font-jp text-[80px] leading-none">
          {q.prompt}
        </p>
      </Card>
      <ul aria-labelledby="placement-prompt" className={cn('grid gap-2', stage === 'kana' && 'grid-cols-2')}>
        {q.choices.map((c) => (
          <li key={c}>
            <Button
              type="button"
              variant="outline"
              onClick={() => answer(c)}
              className={cn(
                'h-auto min-h-12 w-full rounded-2xl bg-card px-4 py-2 text-[15px] font-semibold whitespace-normal',
                stage === 'kana' ? 'justify-center' : 'justify-start text-left',
              )}
            >
              {c}
            </Button>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="ghost"
        onClick={() => answer(null)}
        className="h-12 rounded-full text-[15px] font-bold text-muted-foreground"
      >
        Not sure
      </Button>
    </main>
  )
}

export default function Placement({ seed }: { seed?: number }) {
  return (
    <LevelGate always>
      <PlacementPage seed={seed} />
    </LevelGate>
  )
}
