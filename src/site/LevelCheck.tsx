import { Fragment, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type ReactNode, type Ref } from 'react'
import { MISTAKES, SENTENCES, START_KANJI, WORDS } from './content'
import { Check } from './Check'
import { plain } from './furigana'
import { Japanese, Reason } from './Japanese'
import { LEVELS, overallLevel, startLevelAfter, type Action, type Check as State, type Step } from './rules'
import { scrollToStart } from './scroll'
import { Stair } from './Stair'

const NAMES: Record<Step, string> = { 1: 'Read the kanji', 2: 'Find the mistake', 3: 'Can you read the sentence?' }
/** How long a right answer in step 1 stays on screen before the next word. */
const MOVE_ON_AFTER = 1400

type Props = { state: State; go: Dispatch<Action>; onJoin?: () => void }
/** Where the focus goes when the screen changes: its heading, or the card with the answer. */
type Landing = { landing: Ref<HTMLElement & HTMLDivElement & HTMLHeadingElement> }

type CheckProps = {
  check: State
  go: Dispatch<Action>
  /** What shows under the row of levels before they start. null once they have. */
  start?: ReactNode
  /** Adds a way to the sign-up under the result. */
  onJoin?: () => void
  sectionRef?: Ref<HTMLElement>
}

/** The row of levels, then the 3 steps and the result. The rules are in rules.ts. */
export function LevelCheck({ check, go, start = null, onJoin, sectionRef }: CheckProps) {
  const landing = useRef<HTMLElement & HTMLDivElement & HTMLHeadingElement>(null)
  const quiz = useRef<HTMLDivElement>(null)
  const { step, view, at, word } = check
  const started = !start
  // A right answer in step 1 stays on the button they pressed, and moves on by itself.
  const movesOn = step === 1 && view === 'answer' && check.right

  // The focus follows the screen, and in a low window so does the page. On a phone the first question is there from the start, and then nothing moves.
  const screen = started ? `${step} ${view} ${at} ${word}` : 'start'
  const last = useRef(screen)
  useLayoutEffect(() => {
    if (last.current === screen) return
    last.current = screen
    if (movesOn) return
    landing.current?.focus({ preventScroll: true })
    scrollToStart(quiz.current)
  }, [screen, movesOn])
  useEffect(() => {
    if (!movesOn) return
    const timer = setTimeout(() => go({ type: 'next' }), MOVE_ON_AFTER)
    return () => clearTimeout(timer)
  }, [movesOn, at, word, go])

  // What's on screen, for layout.css.
  const looks = !started ? 'op' : view === 'between' || view === 'result' ? view : `s${step}`
  return (
    <section className={`quiz ${looks}`} ref={sectionRef} tabIndex={-1} aria-label="Find your level">
      <div className="lsn" ref={quiz}>
        {started && (
          <p className="ltop">
            <span>Find your level</span>
            {view !== 'result' && <span className="of">Step {step} of 3</span>}
          </p>
        )}
        <Stair check={started ? check : null} />
        {start ?? <Screen state={check} go={go} landing={landing} onJoin={onJoin} />}
      </div>
    </section>
  )
}

function Screen(props: Props & Landing) {
  const { step, view, at, word } = props.state
  if (view === 'result') return <Result {...props} />
  if (view === 'between') return <Between {...props} />
  if (step === 1) return <ReadTheKanji key={`${at} ${word}`} {...props} />
  return step === 2 ? <FindTheMistake {...props} /> : <ReadTheSentence {...props} />
}

function StepName({ state, landing }: Omit<Props, 'go'> & Landing) {
  return (
    <h2 className="qh" ref={landing} tabIndex={-1}>
      <span className="lvl">{LEVELS[state.at]}</span> {NAMES[state.step]}
    </h2>
  )
}

/** Under a question: Back, Not sure, Skip step. */
function UnderQuestion({ state: { step }, go }: Props) {
  return (
    <div className="under brow3">
      <span className="l">
        {step > 1 && (
          <button type="button" className="txtbtn" aria-label={`Back to step ${step - 1}`} onClick={() => go({ type: 'back' })}>
            Back
          </button>
        )}
      </span>
      <span>
        {step < 3 && (
          <button type="button" className="btn2" onClick={() => go({ type: 'notSure' })}>
            Not sure
          </button>
        )}
      </span>
      <span className="r">
        {step < 3 && (
          <button type="button" className="txtbtn" aria-label={`Skip step ${step}`} onClick={() => go({ type: 'skip' })}>
            Skip step
          </button>
        )}
      </span>
    </div>
  )
}

function Next({ go, children = 'Next' }: { go: Dispatch<Action>; children?: ReactNode }) {
  return (
    <div className="under">
      <button type="button" className="btn" onClick={() => go({ type: 'next' })}>
        {children}
      </button>
    </div>
  )
}

function shuffled<T>(items: T[]): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item)
}

function ReadTheKanji({ state, go, landing }: Props & Landing) {
  const q = WORDS[state.at][state.word]
  const [choices] = useState(() => shuffled(q.choices))
  const answered = state.view === 'answer'
  if (answered && !state.right)
    return (
      <>
        <div className="mid">
          <div className="card tc" ref={landing} tabIndex={-1}>
            {state.picked && (
              <small>
                You picked <span lang="ja">{state.picked}</span>
              </small>
            )}
            <span className="wd">
              <Japanese parts={q.word} />
            </span>
            <b>{q.meaning}</b>
            <Reason parts={q.why} />
          </div>
        </div>
        <Next go={go} />
      </>
    )
  return (
    <>
      <StepName state={state} landing={landing} />
      {/* The word is on its tile, and the tiles are only drawn. */}
      <p className="only" lang="ja">
        {plain(q.word)}
      </p>
      <div className="answers2" role="group" aria-label="How do you read this?">
        {choices.map((reading) => (
          <button type="button" className="answer short" lang="ja" key={reading} onClick={() => go({ type: 'pick', reading })}>
            {reading}
            {answered && reading === q.right && <Check label="Right" />}
          </button>
        ))}
      </div>
      <UnderQuestion state={state} go={go} />
    </>
  )
}

function FindTheMistake({ state, go, landing }: Props & Landing) {
  const q = MISTAKES[state.at]
  if (state.view === 'answer')
    return (
      <>
        <div className="mid">
          <div className="card tc" ref={landing} tabIndex={-1}>
            {state.right && <Check label="Right" />}
            {state.tapped !== null && !state.right && (
              <small>
                You tapped <Japanese parts={q.pieces[state.tapped]} />
              </small>
            )}
            <p className="bsay">
              The mistake: <Japanese parts={q.pieces[q.mistake]} />
            </p>
            <p className="bsay">
              It should be <Japanese parts={q.fix} />
            </p>
            <Reason parts={q.why} />
          </div>
        </div>
        <Next go={go} />
      </>
    )
  return (
    <>
      <StepName state={state} landing={landing} />
      <div className="mid bld">
        <p className="en">{q.meaning}</p>
        <div className="btray" role="group" aria-label="Which part has the mistake?">
          {q.pieces.map((piece, i) => (
            // A last 、 or 。 leaves half its width empty: "end" takes it off.
            <button type="button" className={/[、。]$/.test(plain(piece)) ? 'blk end' : 'blk'} key={i} onClick={() => go({ type: 'tap', piece: i })}>
              <Japanese parts={piece} />
            </button>
          ))}
        </div>
      </div>
      <UnderQuestion state={state} go={go} />
    </>
  )
}

function ReadTheSentence({ state, go, landing }: Props & Landing) {
  const q = SENTENCES[state.at]
  const answered = state.view === 'answer'
  return (
    <>
      <StepName state={state} landing={answered ? null : landing} />
      <div className="card qc" ref={answered ? landing : undefined} tabIndex={-1}>
        <p className="sent">
          {q.phrases.map((phrase, i) => (
            <Fragment key={i}>
              <span className="nb">
                <Japanese parts={phrase} hideReadings={!answered} />
              </span>
              <wbr />
            </Fragment>
          ))}
        </p>
        {answered && <p className="en">{q.meaning}</p>}
      </div>
      {answered ? (
        <Next go={go} />
      ) : (
        <>
          <div className="answers2" role="group" aria-label={NAMES[3]}>
            <button type="button" className="answer short en" onClick={() => go({ type: 'canRead', yes: true })}>
              I can read it
            </button>
            <button type="button" className="answer short en" onClick={() => go({ type: 'canRead', yes: false })}>
              Not yet
            </button>
          </div>
          <UnderQuestion state={state} go={go} />
        </>
      )}
    </>
  )
}

/** "about N4". 0 is below N5, and the page never says that. */
const about = (level: number) => `about ${LEVELS[level - 1]}`

function Between({ state, go, landing }: Props & Landing) {
  const level = overallLevel(state.levels)
  return (
    <>
      <div className="mid">
        <h2 className="res" ref={landing} tabIndex={-1}>
          Your level after step {state.step}: {level === 0 ? 'beginner' : about(level)}
        </h2>
      </div>
      <Next go={go}>Next: {NAMES[(state.step + 1) as Step]}</Next>
    </>
  )
}

function Result({ state, go, landing, onJoin }: Props & Landing) {
  const level = overallLevel(state.levels)
  const start = START_KANJI.find((s) => s.level === startLevelAfter(level))!
  return (
    <>
      <div className="mid end">
        <h2 className="res" ref={landing} tabIndex={-1}>
          {level === 0 ? 'You’re a beginner' : `Your level is ${about(level)}`}
        </h2>
        <div className="card">
          <b>{level === 0 ? 'You can start with kana or N5' : `You can start with ${start.level}`}</b>
          <span className="samples">
            {start.kanji.map((kanji) => (
              <span className="pt n" lang="ja" key={kanji}>
                {kanji}
              </span>
            ))}
            <span className="pt more">+{start.more.toLocaleString('en-US')}</span>
          </span>
        </div>
      </div>
      <div className="under">
        <p className="says">In the app, your lessons start at your level.</p>
        {onJoin && (
          <button type="button" className="btn" onClick={onJoin}>
            Join waitlist
          </button>
        )}
        <button type="button" className="txtbtn" onClick={() => go({ type: 'again' })}>
          Start again
        </button>
      </div>
    </>
  )
}
