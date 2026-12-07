import { Check, ChevronLeft, CloudOff } from 'lucide-react'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { entranceDelay } from '@/components/learn/ItemRow'
import { ItemTile } from '@/components/learn/ItemTile'
import { Pieces, Ruby } from '@/components/learn/Ruby'
import { LevelGate } from '@/components/LevelGate'
import { BackLink } from '@/components/BackLink'
import { EmptyState } from '@/components/EmptyState'
import { SessionHeader } from '@/components/learn/SessionHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import course from '@/content/course'
import { GRAMMAR_INDEX, useGrammar, useGrammarFailed, type GrammarPattern } from '@/content/grammar'
import { grammarId } from '@/learn/grammar'
import {
  GRAMMAR_STAGES,
  grammarStage,
  PASS_MARK,
  placedItems,
  placementStage,
  scoreStage,
  STAGE_SIZE,
  stageItems,
  suggestStart,
  VERB_STAGES,
  verbStage,
  type Area,
  type PlacementQuestion,
  type Stage,
  type StageResult,
} from '@/learn/placement'
import { seeded } from '@/learn/random'
import { placeAll } from '@/learn/schedule'
import { FORMS, formId } from '@/learn/verbs'
import { useProgress } from '@/lib/progress/useProgress'
import { StackTile } from '@/pages/progress/parts'
import type { Settings } from '@/lib/progress/types'
import { cn } from '@/lib/utils'

const column = 'mx-auto flex min-h-[calc(100dvh-4rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

/** A result's buttons, fixed at the bottom of the screen so they're always in view, with room kept for them below the page.
    Through a portal: <main> keeps its arrival transform, which would make fixed scroll with the page. */
/** False for a test kept mounted but hidden (the first visit's earlier test): its fixed buttons stay away. */
const Shown = createContext(true)

function FixedActions({ children }: { children: ReactNode }) {
  const shown = useContext(Shown)
  const box = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [shown])
  return (
    <>
      <div aria-hidden="true" className="shrink-0" style={{ height }} />
      {shown &&
        createPortal(
        <div ref={box} className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background from-80% to-transparent pt-6">
          <div className="mx-auto grid w-full max-w-[480px] gap-2 px-4 pb-[max(16px,env(safe-area-inset-bottom))]">{children}</div>
        </div>,
        document.body,
      )}
    </>
  )
}

/** What each area's test says about itself, and how it names its stages. */
const AREAS: Record<Area, { title: string; intro: string; stageName: (s: Stage) => string; known: (s: Stage) => string }> = {
  kanji: {
    title: 'Kana and kanji test',
    intro: 'A few kana, then a few kanji. About 2 minutes.',
    stageName: (s) => (s === 'kana' ? 'Kana' : `${s} kanji`),
    known: (s) => (s === 'kana' ? 'kana' : `${s} kanji`),
  },
  verbs: {
    title: 'Verb forms test',
    intro: 'Pick the form asked for, one verb at a time. About 2 minutes.',
    stageName: (s) => `${s} verb forms`,
    known: (s) => `${s} verb forms`,
  },
  grammar: {
    title: 'Grammar test',
    intro: 'Pick what fills the gap in each sentence. About 3 minutes.',
    stageName: (s) => `${s} grammar`,
    known: (s) => `${s} patterns`,
  },
}

type Built = { stage: Stage; questions: PlacementQuestion[] }[]

/** A test run as part of the first visit: the three tests one after another, saved together at the end. */
export type Flow = {
  /** Before the test: its intro's Back, or the first question's back when there is no intro. */
  back: () => void
  /** On to the next test, with this one's results (null when skipped). */
  next: (results: StageResult[] | null) => void
  /** Straight to the first lesson, with this test's results (null when skipped). */
  finish: (results: StageResult[] | null) => void
}

function build(area: Area, seed: number, grammar: GrammarPattern[] | null): Built {
  const rng = seeded(seed)
  if (area === 'verbs') return VERB_STAGES.map((stage) => ({ stage, questions: verbStage(stage, rng) }))
  if (area === 'grammar') return GRAMMAR_STAGES.map((stage) => ({ stage, questions: grammarStage(stage, grammar ?? [], rng) }))
  // Kana first, then each kanji level the app teaches, in order.
  const stages: Stage[] = ['kana', ...new Set(course.kanji.map((k) => k.level))]
  return stages.map((stage) => ({ stage, questions: placementStage(stage, course, rng) }))
}

/** "You read 8 of 8 kana, and knew 2 of 8 N5 kanji." */
function summary(area: Area, results: StageResult[]) {
  const parts = results.map((r) =>
    r.stage === 'kana' ? `read ${r.right} of ${STAGE_SIZE} kana` : `knew ${r.right} of ${STAGE_SIZE} ${AREAS[area].known(r.stage)}`,
  )
  return `You ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}` : parts[0]}.`
}

/** How an item shows on its tile: 〜て for a form, the pattern for grammar. */
function tileText(id: string): string {
  const form = FORMS.find((f) => formId(f.key) === id)
  if (form) return `〜${form.ending}`
  return GRAMMAR_INDEX.find((p) => grammarId(p.id) === id)?.pattern ?? id
}

function Question({ q, stage }: { q: PlacementQuestion; stage: Stage }) {
  if (q.kind === 'verb')
    return (
      <>
        <p id="placement-prompt" className="text-xl font-bold text-foreground">
          Which is its {q.formName}?
        </p>
        <Ruby text={q.verb.furigana} className="my-1 text-[48px] leading-[1.6]" />
        <p className="text-base text-muted-foreground">{q.verb.meaning}</p>
      </>
    )
  if (q.kind === 'blank') {
    const text = (f: typeof q.before) => f.map(([t]) => t).join('')
    return (
      <>
        <p id="placement-prompt" className="text-xl font-bold text-foreground">
          What fills the gap?
        </p>
        <p className="sr-only">
          {text(q.before)}, gap, {text(q.after)}. {q.en}
        </p>
        <p aria-hidden="true" lang="ja" className="my-1 font-jp text-2xl leading-[2]">
          <Pieces text={q.before} />
          <span className="mx-1 inline-block min-w-16 border-b-2 border-muted-foreground px-1 leading-[1.25]">{' '}</span>
          <Pieces text={q.after} />
        </p>
        <p aria-hidden="true" className="text-base text-muted-foreground">
          {q.en}
        </p>
      </>
    )
  }
  return (
    <>
      <p id="placement-prompt" className="text-xl font-bold text-foreground">
        {stage === 'kana' ? 'What sound is this?' : 'What does it mean?'}
      </p>
      <p lang="ja" className="my-2 font-jp text-[80px] leading-none">
        {q.prompt}
      </p>
    </>
  )
}

/**
 * A short test that suggests where to start in one area, stopping at the first stage the learner
 * doesn't pass. No marks, no right or wrong shown, and Back always goes to the last question,
 * with the answer given still picked, so any answer can be changed.
 */
function PlacementPage({ area, seed, grammar, flow }: { area: Area; seed?: number; grammar: GrammarPattern[] | null; flow?: Flow }) {
  const { progress } = useProgress()
  const info = AREAS[area]
  const [stages] = useState(() => build(area, seed ?? Date.now(), grammar))
  const [started, setStarted] = useState(false)
  const [at, setAt] = useState({ stage: 0, question: 0 })
  /** The answer given to each question; null for Not sure, undefined for not reached yet. */
  const [answers, setAnswers] = useState<(string | null | undefined)[][]>(() => stages.map(() => []))
  const [done, setDone] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  // Where Not now and leaving go: home on a first visit, else Settings, where the tests live.
  const exitTo = flow || (area === 'kanji' && !progress.settings.startLevel) ? '/' : '/settings'

  useEffect(() => {
    if (done) heading.current?.focus()
  }, [done])

  const results: StageResult[] = []
  for (let i = 0; i <= Math.min(at.stage, stages.length - 1); i++) {
    if (i === at.stage && !done) break
    results.push(scoreStage(stages[i].stage, stages[i].questions, answers[i]))
  }

  if (!started)
    return (
      <main className={column}>
        {/* A page, not a card: the title says where you are, one line says what it is (design system, Hierarchy). */}
        <div className="grid animate-rise gap-2 pt-1">
          <BackLink to={exitTo} label="Back" onBack={flow?.back} />
          <h1 className="text-3xl font-bold tracking-[-0.01em]">{info.title}</h1>
          <p className="text-base text-muted-foreground">{info.intro}</p>
        </div>
        <div className="mt-auto grid gap-2 pt-2">
          <Button className={bigButton} onClick={() => setStarted(true)}>
            Start the test
          </Button>
          {flow ? (
            <Button
              variant="ghost"
              className={cn(bigButton, 'text-muted-foreground')}
              onClick={() => (area === 'grammar' ? flow.finish(null) : flow.next(null))}
            >
              Skip this test
            </Button>
          ) : (
            <Button asChild variant="ghost" className={cn(bigButton, 'text-muted-foreground')}>
              <Link to={exitTo}>Not now</Link>
            </Button>
          )}
        </div>
      </main>
    )

  const back = () => {
    if (done) return setDone(false)
    if (at.question > 0) return setAt({ ...at, question: at.question - 1 })
    if (at.stage > 0) return setAt({ stage: at.stage - 1, question: stages[at.stage - 1].questions.length - 1 })
    setStarted(false)
  }

  if (done) return <Result area={area} results={results} heading={heading} onBack={back} flow={flow} />

  const { stage, questions } = stages[at.stage]
  const q = questions[at.question]
  const given = answers[at.stage][at.question]
  const answer = (choice: string | null) => {
    const stageAnswers = [...answers[at.stage]]
    stageAnswers[at.question] = choice
    setAnswers(answers.map((a, i) => (i === at.stage ? stageAnswers : a)))
    if (at.question + 1 < questions.length) return setAt({ ...at, question: at.question + 1 })
    const { right } = scoreStage(stage, questions, stageAnswers)
    if (right >= PASS_MARK && at.stage + 1 < stages.length) return setAt({ stage: at.stage + 1, question: 0 })
    setDone(true)
  }
  const chosen = (c: string | null) => given !== undefined && given === c

  return (
    <main className={column}>
      <h1 className="sr-only">{info.title}</h1>
      {/* The same line as a lesson's: ✕ to leave, where you are, how far along. Back sits below, as in lessons. */}
      <SessionHeader
        title={info.stageName(stage)}
        pos={at.question}
        total={questions.length}
        value={(at.question / questions.length) * 100}
        label="Test progress"
        confirm="Your answers so far won't be saved."
        leaveTo={exitTo}
        leaveWhat={{ title: 'Leave this test?', stay: 'Keep going', leave: 'Leave test' }}
      />
      <Card key={`${at.stage}-${at.question}`} className="animate-rise items-center gap-2 rounded-3xl px-5 py-5 text-center">
        <Question q={q} stage={stage} />
      </Card>
      <ul
        key={`choices-${at.stage}-${at.question}`}
        aria-labelledby="placement-prompt"
        className={cn('grid gap-2', (stage === 'kana' || q.kind !== 'pick') && 'grid-cols-2')}
      >
        {q.choices.map((c, i) => (
          <li key={c} className="animate-rise-sm" style={{ animationDelay: `${entranceDelay(i)}ms` }}>
            <Button
              type="button"
              variant="outline"
              aria-pressed={chosen(c)}
              onClick={() => answer(c)}
              className={cn(
                'h-auto min-h-12 w-full rounded-2xl bg-card px-4 py-2 text-base font-semibold whitespace-normal',
                q.kind === 'pick' && stage !== 'kana' ? 'justify-start text-left' : 'justify-center',
                q.kind !== 'pick' && 'font-jp text-xl',
                chosen(c) && 'border-primary bg-primary/10 hover:bg-primary/15',
              )}
            >
              {q.kind !== 'pick' ? <span lang="ja">{c}</span> : c}
              {chosen(c) && <Check className="ml-auto size-4 shrink-0 animate-rise-sm text-primary" strokeWidth={3} aria-hidden="true" />}
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex gap-3">
        <Button type="button" variant="secondary" aria-label="Previous question" className="size-12 shrink-0 rounded-full" onClick={back}>
          <ChevronLeft className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-pressed={chosen(null)}
          onClick={() => answer(null)}
          className={cn('h-12 flex-1 rounded-full text-base font-bold text-muted-foreground', chosen(null) && 'bg-muted text-foreground')}
        >
          Not sure
        </Button>
      </div>
    </main>
  )
}

/** The suggestion, with a way back to change answers. Forms and patterns passed are shown as they will look: mastered. */
function Result({
  area,
  results,
  heading,
  onBack,
  flow,
}: {
  area: Area
  results: StageResult[]
  heading: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  flow?: Flow
}) {
  const { progress, update } = useProgress()
  const navigate = useNavigate()
  const { start, passedAll } = suggestStart(results)
  const placed = placedItems(area, results)
  const fresh = placed.filter((id) => !(id in progress.items))
  const changeAnswers = (
    <Button variant="ghost" className={cn(bigButton, 'text-muted-foreground')} onClick={onBack}>
      <ChevronLeft className="size-4" strokeWidth={2.5} aria-hidden="true" />
      Change my answers
    </Button>
  )
  // On the first visit nothing is saved yet: Continue goes on to the grammar test, and the first lesson saves both.
  const last = area === 'grammar'
  const flowButtons = flow && (
    <FixedActions>
      {last ? (
        <Button className={bigButton} onClick={() => flow.finish(results)}>
          Start first lesson
        </Button>
      ) : (
        <>
          <Button className={bigButton} onClick={() => flow.next(results)}>
            Continue to grammar test
          </Button>
          <Button variant="secondary" className={bigButton} onClick={() => flow.finish(results)}>
            Start first lesson
          </Button>
        </>
      )}
      {changeAnswers}
    </FixedActions>
  )

  if (area === 'kanji') {
    const name = start === 'kana' ? 'kana' : `${start} kanji`
    return (
      <main className={column}>
        <Card className="gap-3 rounded-3xl px-5 py-5 text-center">
          <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
            Start with {name}
          </h1>
          <p className="animate-rise text-base [animation-delay:60ms]">{summary(area, results)}</p>
          {passedAll && (
            <p className="text-base text-muted-foreground">That's every level in the test. Lessons skip anything you already know.</p>
          )}
        </Card>
        {flowButtons || (
        <FixedActions>
          <Button
            className={bigButton}
            onClick={() => {
              const before = progress.settings
              update((p) => ({
                ...p,
                settings: { ...p.settings, startLevel: start, placement: { ...p.settings.placement, kana: start === 'kana' ? 'Kana' : start } },
              }))
              navigate('/')
              toast(`Lessons start with ${name}`, {
                action: {
                  label: 'Undo',
                  onClick: () =>
                    update((p) => ({ ...p, settings: { ...p.settings, startLevel: before.startLevel, placement: before.placement } })),
                },
              })
            }}
          >
            Start here
          </Button>
          <Button asChild variant="secondary" className={bigButton}>
            <Link to={progress.settings.startLevel ? '/settings#start' : '/'}>Choose where to start</Link>
          </Button>
          {changeAnswers}
        </FixedActions>
        )}
      </main>
    )
  }

  const what = area === 'verbs' ? 'verb forms' : 'grammar patterns'
  const one = area === 'verbs' ? 'form' : 'pattern'
  const title = passedAll ? `You know the ${what} well` : `Start with ${start} ${area === 'verbs' ? 'verb forms' : 'grammar'}`
  // A form's exceptions are saved with it but not shown: the result counts forms.
  const counted = placed.filter((id) => !id.startsWith('exception:'))
  // The result as Settings shows it under Find your level.
  const recordResult = (settings: Settings): Settings => ({
    ...settings,
    placement: { ...settings.placement, [area]: passedAll ? 'All' : start },
  })
  return (
    <main className={column}>
      <Card className="items-center gap-3 rounded-3xl px-5 py-5 text-center">
        <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
          {title}
        </h1>
        {/* One block per level, so it's clear which forms are which level and which count as mastered. */}
        <div className="flex w-full flex-col gap-6 py-2">
          {results.map((r, j) => {
            const items = stageItems(area, r.stage).filter((id) => !id.startsWith('exception:'))
            const isStart = !passedAll && r.stage === start
            const known = new Set(placed)
            // Verb levels show all 8 forms; a grammar level has ~100 patterns, so a few and a stack with the real count.
            const cap = area === 'verbs' ? items.length : 3
            const ordered = [...items.filter((id) => known.has(id)), ...items.filter((id) => !known.has(id))]
            const sample = ordered.slice(0, cap)
            return (
              <section key={r.stage} aria-label={AREAS[area].stageName(r.stage)} className="flex flex-col items-center gap-2">
                <div className="flex flex-col items-center">
                  <h2 className="text-base font-bold">{AREAS[area].stageName(r.stage)}</h2>
                  <p className="text-base text-muted-foreground">
                    You knew {r.right} of {STAGE_SIZE}
                    {isStart ? ' · Lessons start here' : ''}
                  </p>
                </div>
                <ul className="flex flex-wrap items-center justify-center gap-1.5">
                  {sample.map((id, n) => {
                    const mastered = known.has(id)
                    return (
                      <li key={id}>
                        <ItemTile
                          text={tileText(id)}
                          level={mastered ? 5 : 0}
                          label={`${tileText(id)}, ${mastered ? 'counted as mastered' : 'to learn'}`}
                          effect={mastered ? { kind: 'master', from: 0, delay: 250 + entranceDelay(j * 8 + n) * 2 } : undefined}
                          className="h-11 px-3 text-xl"
                        />
                      </li>
                    )
                  })}
                  {items.length > sample.length && (
                    <li className="size-11 shrink-0" aria-label={`and ${items.length - sample.length} more`}>
                      <StackTile more={items.length - sample.length} />
                    </li>
                  )}
                </ul>
              </section>
            )
          })}
        </div>
        <p className="text-base text-muted-foreground">
          {counted.length > 0
            ? `The filled ${one}s count as mastered. They come back in Review now and then.`
            : `Lessons start with the first ${one}.`}
        </p>
      </Card>
      {flowButtons || (
      <FixedActions>
        {counted.length > 0 ? (
          <Button
            className={bigButton}
            onClick={() => {
              const before = progress.settings.placement
              update((p) => ({ ...p, items: placeAll(p.items, placed, Date.now()), settings: recordResult(p.settings) }))
              navigate('/')
              if (!fresh.length) return
              toast(`${fresh.length} ${fresh.length === 1 ? one : `${one}s`} marked as mastered`, {
                action: {
                  label: 'Undo',
                  onClick: () =>
                    update((p) => ({
                      ...p,
                      items: Object.fromEntries(Object.entries(p.items).filter(([id]) => !fresh.includes(id))),
                      settings: { ...p.settings, placement: before },
                    })),
                },
              })
            }}
          >
            Mark as mastered
          </Button>
        ) : (
          <Button asChild className={bigButton}>
            <Link to={area === 'verbs' ? '/verbs' : '/grammar'} onClick={() => update((p) => ({ ...p, settings: recordResult(p.settings) }))}>
              Start first lesson
            </Link>
          </Button>
        )}
        <Button asChild variant="secondary" className={bigButton}>
          <Link to={flow ? '/' : '/settings'}>Not now</Link>
        </Button>
        {changeAnswers}
      </FixedActions>
      )}
    </main>
  )
}

/** Grammar loads on demand: its test waits for it, quietly. */
function GrammarPlacement({ seed, flow }: { seed?: number; flow?: Flow }) {
  const grammar = useGrammar(true)
  const [failed, retry] = useGrammarFailed()
  const exitTo = flow ? '/' : '/settings'
  if (!grammar) {
    // Offline with nothing saved yet: say so, with a way to try again and the way back.
    if (failed)
      return (
        <EmptyState
          icon={CloudOff}
          title="Grammar didn't load"
          note="Check your connection and try again."
          actions={[
            { onClick: retry, label: 'Try again', primary: true },
            { to: exitTo, label: flow ? 'Back to Today' : 'Back to Settings' },
          ]}
        />
      )
    // While it loads, the test's header is already there, with its way out.
    return (
      <main className={column}>
        <SessionHeader heading title="Grammar test" leaveTo={exitTo} />
      </main>
    )
  }
  return <PlacementPage area="grammar" seed={seed} grammar={grammar} flow={flow} />
}

const FIRST: Area[] = ['verbs', 'grammar']

/**
 * The first visit, after the welcome's stair has placed kana and kanji: the verb forms test, then grammar.
 * Both stay mounted, so Back to the first finds it as it was. Nothing is saved until the first lesson.
 */
function FirstPlacement({ seed }: { seed?: number }) {
  const { update } = useProgress()
  const navigate = useNavigate()
  // Where the stair stopped, so Back can show its result again.
  const miss = (useLocation().state as { miss?: number } | null)?.miss
  const [at, setAt] = useState(0)
  const [found, setFound] = useState<Partial<Record<Area, StageResult[] | null>>>({})
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [at])

  const save = (all: Partial<Record<Area, StageResult[] | null>>) => {
    const placed = (['verbs', 'grammar'] as const).flatMap((a) => (all[a] ? placedItems(a, all[a]) : []))
    update((p) => {
      const placement = { ...p.settings.placement }
      for (const a of ['verbs', 'grammar'] as const) {
        const r = all[a]
        if (!r) continue
        const { start, passedAll } = suggestStart(r)
        placement[a] = passedAll ? 'All' : start
      }
      return { ...p, items: placeAll(p.items, placed, Date.now()), settings: { ...p.settings, placement } }
    })
    navigate('/learn', { replace: true })
  }

  const flowFor = (i: number): Flow => ({
    // Back from the first test returns to the stair's result.
    back: () => (i === 0 ? navigate('/welcome', { replace: true, state: { miss } }) : setAt(i - 1)),
    next: (results) => {
      setFound((f) => ({ ...f, [FIRST[i]]: results }))
      setAt(i + 1)
    },
    // Only the tests up to this one count: a later one done before coming Back is left out.
    finish: (results) => save({ ...Object.fromEntries(FIRST.slice(0, i).map((a) => [a, found[a]])), [FIRST[i]]: results }),
  })

  return (
    <LevelGate always>
      {FIRST.map((area, i) => (
        <div key={area} hidden={i !== at}>
          <Shown.Provider value={i === at}>
            {i <= at &&
              (area === 'grammar' ? (
                <GrammarPlacement seed={seed} flow={flowFor(i)} />
              ) : (
                <PlacementPage area={area} seed={seed} grammar={null} flow={flowFor(i)} />
              ))}
          </Shown.Provider>
        </div>
      ))}
    </LevelGate>
  )
}

export default function Placement({ seed, area = 'kanji', first = false }: { seed?: number; area?: Area; first?: boolean }) {
  if (first) return <FirstPlacement seed={seed} />
  return (
    <LevelGate always={area === 'kanji'}>
      {area === 'grammar' ? <GrammarPlacement seed={seed} /> : <PlacementPage area={area} seed={seed} grammar={null} />}
    </LevelGate>
  )
}
