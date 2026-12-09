import { Check, ChevronLeft, CloudOff } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { entranceDelay } from '@/components/learn/ItemRow'
import { ItemTile } from '@/components/learn/ItemTile'
import { Pieces, Ruby } from '@/components/learn/Ruby'
import { LevelGate } from '@/components/LevelGate'
import { BackLink } from '@/components/BackLink'
import { BarShown, BottomBar } from '@/components/BottomBar'
import { StepBack } from '@/components/StepBack'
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
import { SAMPLES, START_TOTALS } from '@/learn/stair'
import { cn } from '@/lib/utils'

const column = 'mx-auto flex min-h-[calc(100dvh-1rem)] sm:min-h-0 w-full max-w-[480px] flex-col gap-3 px-4 pb-6'
const bigButton = 'h-13 w-full rounded-full text-base font-bold'

/** What each area’s test says about itself, and how it names its stages. */
const AREAS: Record<Area, { title: string; intro: string; stageName: (s: Stage) => string; known: (s: Stage) => string }> = {
  kanji: {
    title: 'Find your kana and kanji level',
    intro: 'A few kana, then a few kanji. About 2 minutes.',
    stageName: (s) => (s === 'kana' ? 'Kana' : `${s} kanji`),
    known: (s) => (s === 'kana' ? 'kana' : `${s} kanji`),
  },
  verbs: {
    title: 'Find your verb forms level',
    intro: 'Pick the form asked for, one verb at a time. About 2 minutes.',
    stageName: (s) => `${s} verb forms`,
    known: (s) => `${s} verb forms`,
  },
  grammar: {
    title: 'Find your grammar level',
    intro: 'Pick what fills the gap in each sentence. About 4 minutes.',
    stageName: (s) => `${s} grammar`,
    known: (s) => `${s} patterns`,
  },
}

type Built = { stage: Stage; questions: PlacementQuestion[] }[]

/** A test run as part of the first visit: the three tests one after another, saved together at the end. */
export type Flow = {
  /** Before the test: its intro’s Back, or the first question’s back when there is no intro. */
  back: () => void
  /** On to the next test, with this one’s results (null when skipped). */
  next: (results: StageResult[] | null) => void
  /** Straight to the first lesson, with this test’s results (null when skipped). */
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
 * doesn’t pass. No marks, no right or wrong shown, and Back always goes to the last question,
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
        {/* A page, not a card: the title says where you are, one line says what it is (design system, Hierarchy).
            Its one way back names where it goes; the first visit’s says which step it returns to. */}
        <div className="grid animate-rise gap-2 pt-1">
          <BackLink to={exitTo} label={flow ? (area === 'grammar' ? AREAS.verbs.title : 'Your level') : exitTo === '/' ? 'Today' : 'Settings'} onBack={flow?.back} />
          <h1 className="text-3xl font-bold tracking-[-0.01em]">{info.title}</h1>
          <p className="text-base text-muted-foreground">{info.intro}</p>
        </div>
        <BottomBar>
          <Button className={bigButton} onClick={() => setStarted(true)}>
            Start the level check
          </Button>
          {/* On the first visit the test can be skipped, which moves on rather than back. */}
          {flow && (
            <Button
              variant="ghost"
              className={cn(bigButton, 'text-muted-foreground')}
              onClick={() => (area === 'grammar' ? flow.finish(null) : flow.next(null))}
            >
              Not now
            </Button>
          )}
        </BottomBar>
      </main>
    )

  const back = () => {
    if (done) return setDone(false)
    if (at.question > 0) return setAt({ ...at, question: at.question - 1 })
    if (at.stage > 0) return setAt({ stage: at.stage - 1, question: stages[at.stage - 1].questions.length - 1 })
    setStarted(false)
  }

  if (done) return <Result area={area} results={results} heading={heading} onBack={back} flow={flow} exitTo={exitTo} />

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
      {/* The same line as a lesson’s: ✕ to leave, where you are, how far along. Back sits below, as in lessons. */}
      <SessionHeader
        title={info.title}
        pos={at.question}
        total={questions.length}
        value={(at.question / questions.length) * 100}
        label="Level check progress"
        confirm="Your answers so far won’t be saved."
        leaveTo={exitTo}
        leaveWhat={{ title: 'Leave the level check?', stay: 'Keep going', leave: 'Leave' }}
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
      <BottomBar row>
        <StepBack label="Previous question" onClick={back} />
        <Button
          type="button"
          variant="ghost"
          aria-pressed={chosen(null)}
          onClick={() => answer(null)}
          className={cn('h-13 flex-1 rounded-full text-base font-bold text-muted-foreground', chosen(null) && 'bg-muted text-foreground')}
        >
          Not sure
        </Button>
      </BottomBar>
    </main>
  )
}

/**
 * The result, the same for every test: the test’s bar with ✕, a card with a block per level taken ("You knew 6 of 8",
 * its tiles), where lessons start, and Start here, with a way back to change answers.
 * Forms and patterns passed are shown as they will look: mastered.
 */
function Result({
  area,
  results,
  heading,
  onBack,
  flow,
  exitTo,
}: {
  area: Area
  results: StageResult[]
  heading: RefObject<HTMLHeadingElement | null>
  onBack: () => void
  flow?: Flow
  exitTo: string
}) {
  const { progress, update } = useProgress()
  const navigate = useNavigate()
  const { start, passedAll } = suggestStart(results)
  const placed = placedItems(area, results)
  const known = new Set(placed)
  const fresh = placed.filter((id) => !(id in progress.items))
  const info = AREAS[area]
  const changeAnswers = (
    <Button variant="ghost" className={cn(bigButton, 'text-muted-foreground')} onClick={onBack}>
      <ChevronLeft className="size-4" strokeWidth={2.5} aria-hidden="true" />
      Change my answers
    </Button>
  )
  // On the first visit nothing is saved yet: Continue goes on to the grammar test, and the first lesson saves both.
  const last = area === 'grammar'
  const flowButtons = flow && (
    <BottomBar>
      {last ? (
        <Button className={bigButton} onClick={() => flow.finish(results)}>
          Start first lesson
        </Button>
      ) : (
        <>
          <Button className={bigButton} onClick={() => flow.next(results)}>
            Continue to grammar
          </Button>
          <Button variant="secondary" className={bigButton} onClick={() => flow.finish(results)}>
            Start first lesson
          </Button>
        </>
      )}
      {changeAnswers}
    </BottomBar>
  )

  const kanji = area === 'kanji'
  const one = area === 'verbs' ? 'form' : 'pattern'
  const name = start === 'kana' ? 'kana' : `${start} ${kanji ? 'kanji' : area === 'verbs' ? 'verb forms' : 'grammar'}`
  const title = passedAll && !kanji ? `You know the ${area === 'verbs' ? 'verb forms' : 'grammar patterns'} well` : `Start with ${name}`
  // A form’s exceptions are saved with it but not shown: the result counts forms.
  const counted = placed.filter((id) => !id.startsWith('exception:'))

  // Start here saves the result (and marks what’s known as mastered), then Today shows the next lesson. Undo puts it back.
  const startHere = () => {
    const before = progress.settings
    if (kanji) {
      update((p) => ({
        ...p,
        settings: { ...p.settings, startLevel: start, placement: { ...p.settings.placement, kana: start === 'kana' ? 'Kana' : start } },
      }))
      navigate('/')
      toast(`Lessons start with ${name}`, {
        action: {
          label: 'Undo',
          onClick: () => update((p) => ({ ...p, settings: { ...p.settings, startLevel: before.startLevel, placement: before.placement } })),
        },
      })
      return
    }
    update((p) => ({
      ...p,
      items: placeAll(p.items, placed, Date.now()),
      settings: { ...p.settings, placement: { ...p.settings.placement, [area]: passedAll ? 'All' : start } },
    }))
    navigate('/')
    if (!fresh.length) return
    toast(`${fresh.length} ${fresh.length === 1 ? one : `${one}s`} marked as mastered`, {
      action: {
        label: 'Undo',
        onClick: () =>
          update((p) => ({
            ...p,
            items: Object.fromEntries(Object.entries(p.items).filter(([id]) => !fresh.includes(id))),
            settings: { ...p.settings, placement: before.placement },
          })),
      },
    })
  }

  return (
    <main className={column}>
      {/* The same bar as the questions: ✕ leaves without saving. */}
      <SessionHeader
        title={info.title}
        value={100}
        label="Level check progress"
        confirm="Your answers won’t be saved."
        leaveTo={exitTo}
        leaveWhat={{ title: 'Leave the level check?', stay: 'Keep going', leave: 'Leave' }}
      />
      <Card className="items-center gap-3 rounded-3xl px-5 py-5 text-center">
        <h1 ref={heading} tabIndex={-1} className="animate-rise text-2xl font-bold outline-none">
          {title}
        </h1>
        {/* One block per level, so it’s clear which tiles are which level and which count as mastered. */}
        <div className="flex w-full flex-col gap-6 py-2">
          {results.map((r, j) => {
            const isStart = kanji ? r.stage === start : !passedAll && r.stage === start
            // Kana and kanji show where lessons start: five of its first tiles and the rest stacked (nothing is marked
            // mastered). Verb levels show all 8 forms; a grammar level has ~100 patterns, so a few and a stack.
            const items = kanji
              ? isStart
                ? [...((SAMPLES as Record<string, string>)[r.stage] ?? '')]
                : []
              : stageItems(area, r.stage).filter((id) => !id.startsWith('exception:'))
            const total = kanji ? ((START_TOTALS as Record<string, number>)[r.stage] ?? items.length) : items.length
            const cap = area === 'grammar' ? 3 : items.length
            const ordered = [...items.filter((id) => known.has(id)), ...items.filter((id) => !known.has(id))]
            const sample = ordered.slice(0, cap)
            const read = kanji && r.stage === 'kana' ? 'read' : 'knew'
            return (
              <section key={r.stage} aria-label={info.stageName(r.stage)} className="flex flex-col items-center gap-2">
                <div className="flex flex-col items-center">
                  <h2 className="text-base font-bold">{info.stageName(r.stage)}</h2>
                  <p className="text-base text-muted-foreground">
                    You {read} {r.right} of {STAGE_SIZE}
                    {isStart ? ' · Lessons start here' : ''}
                  </p>
                </div>
                {sample.length > 0 && (
                  <ul
                    className={cn(
                      'gap-1.5',
                      // Kanji: five tiles and the stack in six equal columns, so the narrowest phones shrink them instead of wrapping.
                      kanji ? 'grid w-full max-w-[300px] grid-cols-6' : 'flex flex-wrap items-center justify-center',
                    )}
                  >
                    {sample.map((id, n) => {
                      const mastered = known.has(id)
                      const text = kanji ? id : tileText(id)
                      return (
                        <li key={id}>
                          <ItemTile
                            text={text}
                            level={mastered ? 5 : 0}
                            label={`${text}, ${mastered ? 'counted as mastered' : 'to learn'}`}
                            effect={mastered ? { kind: 'master', from: 0, delay: 250 + entranceDelay(j * 8 + n) * 2 } : undefined}
                            className={kanji ? 'aspect-square w-full text-xl' : 'h-11 px-3 text-xl'}
                          />
                        </li>
                      )
                    })}
                    {total > sample.length && (
                      <li className={kanji ? 'aspect-square w-full' : 'size-11 shrink-0'} aria-label={`and ${total - sample.length} more`}>
                        <StackTile more={total - sample.length} />
                      </li>
                    )}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
        {kanji ? (
          passedAll && <p className="text-base text-muted-foreground">That’s every level here. Lessons skip anything you already know.</p>
        ) : (
          <p className="text-base text-muted-foreground">
            {counted.length > 0
              ? `The filled ${one}s count as mastered. They come back in Review now and then.`
              : `Lessons start with the first ${one}.`}
          </p>
        )}
        {/* Kana and kanji have a choice of where lessons start: changing it sits inside the result, as on the stair. */}
        {kanji && !flow && (
          <Link
            to={progress.settings.startLevel ? '/settings#start' : '/'}
            className="-mb-2 grid h-11 place-items-center rounded-full px-3 font-bold text-muted-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            Choose where to start
          </Link>
        )}
      </Card>
      {flowButtons || (
        <BottomBar>
          <Button className={bigButton} onClick={startHere}>
            Start here
          </Button>
          {changeAnswers}
        </BottomBar>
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
          title="Grammar didn’t load"
          note="Check your connection and try again."
          actions={[
            { onClick: retry, label: 'Try again', primary: true },
            { to: exitTo, label: flow ? 'Back to Today' : 'Back to Settings' },
          ]}
        />
      )
    // While it loads, the test’s header is already there, with its way out.
    return (
      <main className={column}>
        <SessionHeader heading title="Find your grammar level" leaveTo={exitTo} />
      </main>
    )
  }
  return <PlacementPage area="grammar" seed={seed} grammar={grammar} flow={flow} />
}

const FIRST: Area[] = ['verbs', 'grammar']

/**
 * The first visit, after the welcome’s stair has placed kana and kanji: the verb forms test, then grammar.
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
    // Back from the first test returns to the stair’s result.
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
          <BarShown.Provider value={i === at}>
            {i <= at &&
              (area === 'grammar' ? (
                <GrammarPlacement seed={seed} flow={flowFor(i)} />
              ) : (
                <PlacementPage area={area} seed={seed} grammar={null} flow={flowFor(i)} />
              ))}
          </BarShown.Provider>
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
