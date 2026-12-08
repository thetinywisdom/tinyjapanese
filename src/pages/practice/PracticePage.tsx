import { Leaf } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { LevelGate } from '@/components/LevelGate'
import { Practice } from '@/components/learn/Practice'
import { ROUND_LEAVE, ROUND_WHAT } from '@/components/learn/practice-state'
import { RoundDone } from '@/components/learn/RoundDone'
import { Button } from '@/components/ui/button'
import course from '@/content/course'
import { practiceVerbs } from '@/learn/counts'
import { courseItem, reviewQuestions, type LessonItem } from '@/learn/lesson'
import type { Question } from '@/learn/questions'
import { seeded } from '@/learn/random'
import { recall, reviewItem } from '@/learn/schedule'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { useProgress } from '@/lib/progress/useProgress'
import { sections } from '../progress/sections'
import { ASKED, type Ask } from './PracticeSheet'
import { BottomBar } from '@/components/BottomBar'

const column = 'mx-auto flex min-h-[calc(100dvh-1rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'
export const PRACTICE_ROUND = 10

/** What to practice, from the address: one Progress section, or areas and kinds of question from the sheet. */
export interface PracticeChoice {
  section?: string
  areas: string[]
  asks: Ask[]
}

export function readChoice(params: URLSearchParams): PracticeChoice {
  const list = (k: string) => params.get(k)?.split(',').filter(Boolean) ?? []
  return { section: params.get('section') ?? undefined, areas: list('area'), asks: list('ask').filter((a): a is Ask => a in ASKED) }
}

interface Round {
  items: LessonItem[]
  questions: Question[]
  before: ItemProgress[]
}

/** The learned tiles of a choice least likely to be remembered now, asked like Review. Answers count as review. */
export function makePracticeRound(progress: Progress, choice: PracticeChoice, seed: number, now = Date.now()): Round | null {
  // One queue per area, least remembered first; the round takes from each in turn, so every picked area shows up.
  const queues = new Map<string, ItemProgress[]>()
  const seen = new Set<string>()
  for (const s of sections(progress).filter((s) => (choice.section ? s.id === choice.section : !choice.areas.length || choice.areas.includes(s.area)))) {
    for (const t of s.tiles) {
      const p = t.item && progress.items[t.item.id]
      if (!p || seen.has(p.id) || !courseItem(course, p.id)) continue
      seen.add(p.id)
      queues.set(s.area, [...(queues.get(s.area) ?? []), p])
    }
  }
  for (const q of queues.values()) q.sort((a, b) => recall(a, now) - recall(b, now))
  const allowed = choice.asks.length ? choice.asks.flatMap((a) => ASKED[a]) : null
  const rng = seeded(seed)
  const learned = (id: string) => id in progress.items
  const verbs = practiceVerbs(course, progress)
  const picked: { item: LessonItem; before: ItemProgress; questions: Question[] }[] = []
  const lines = [...queues.values()]
  while (picked.length < PRACTICE_ROUND && lines.some((q) => q.length)) {
    for (const q of lines) {
      if (picked.length === PRACTICE_ROUND) break
      // Skip what this choice can’t ask (e.g. a verb form when only Reading is picked).
      while (q.length) {
        const before = q.shift()!
        const item = courseItem(course, before.id)!
        const qs = reviewQuestions(item, before, course, rng, learned, verbs).filter((x) => !allowed || allowed.includes(x.type))
        if (qs.length) {
          picked.push({ item, before, questions: qs })
          break
        }
      }
    }
  }
  if (!picked.length) return null
  return { items: picked.map((p) => p.item), before: picked.map((p) => p.before), questions: picked.flatMap((p) => p.questions) }
}

function PracticeRound() {
  const { progress, update } = useProgress()
  const [params] = useSearchParams()
  const [choice] = useState(() => readChoice(params))
  const [base] = useState(() => Date.now())
  const [count, setCount] = useState(0)
  const [round, setRound] = useState(() => makePracticeRound(progress, choice, base))
  const [finished, setFinished] = useState(false)
  const back = choice.section ? `/progress/${choice.section}` : '/'

  if (!round) {
    return (
      <EmptyState icon={Leaf} title="Nothing to practice yet" titleAs="p" actions={[{ to: '/learn', label: 'Start lesson', primary: true }, { to: back, label: back === '/' ? 'Back to Today' : 'Back to Progress' }]}>
        <h1 className="sr-only">Practice</h1>
      </EmptyState>
    )
  }

  if (!finished) {
    return (
      <main className={column}>
        <h1 className="sr-only">Practice</h1>
        <Practice
          key={count}
          questions={round.questions}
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

  return (
    <main className={`${column} justify-center`}>
      <RoundDone items={round.items} before={round.before} progress={progress} />
      <BottomBar>
        <Button
          className={bigButton}
          onClick={() => {
            setRound(makePracticeRound(progress, choice, base + count + 1) ?? round)
            setCount((c) => c + 1)
            setFinished(false)
          }}
        >
          Another round
        </Button>
        <Button asChild variant="secondary" className={bigButton}>
          <Link to={back}>Done</Link>
        </Button>
      </BottomBar>
    </main>
  )
}

export default function PracticePage() {
  return (
    <LevelGate>
      <PracticeRound />
    </LevelGate>
  )
}
