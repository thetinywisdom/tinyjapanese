import { Fragment, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type ReactNode, type Ref } from 'react'
import { MISTAKES, SENTENCES, START_KANJI, WORDS } from './content'
import { Check } from './Check'
import { plain } from './furigana'
import { Japanese, Reason } from './Japanese'
import { closerTo, LEVELS, levelToShow, startLevelAfter, type Action, type Check as State, type Step } from './rules'
import { enter, type Entrance } from './enter'
import { hopTime, readyTime } from './hop'
import { scrollToStart } from './scroll'
import { Stair } from './Stair'
import { bare, sayNot, type Phrase } from './sayNot'

const NAMES: Record<Step, string> = { 1: 'Read the kanji', 2: 'Find the mistake', 3: 'Can you read the sentence?' }
/** A right answer stays this long: then the next word comes, or the stone of a level they passed starts to hop. As in the app. */
const HOLD = 300
/** The second tap of a double tap would land on the next question, so a new one takes no taps this long. Nobody can read it that fast. */
const NO_TAPS_FOR = 200

/** The result's way to the sign-up form: the words of the form's own button, and where it goes. */
type Join = { words: string; go: () => void }
type Props = { state: State; go: Dispatch<Action>; join?: Join }
/** Where the focus goes when the screen changes: its heading, or the card with the answer. */
type Landing = {
  landing: Ref<HTMLElement & HTMLDivElement & HTMLHeadingElement>
  /** The screen came by itself after a right answer. The button that said "Right" is gone, so the heading says it first, to screen readers only. */
  afterRight?: boolean
}

type CheckProps = {
  check: State
  go: Dispatch<Action>
  /** What shows under the row of levels before they start. null once they have. */
  start?: ReactNode
  /**
   * With the start screen: a click anywhere on it starts, as "Find my level" does (Brian, Dec 17). The button stays the
   * one way for the keyboard and screen readers.
   */
  onStart?: () => void
  /** Adds a way to the sign-up under the result. */
  join?: Join
  sectionRef?: Ref<HTMLElement>
}

/** How the screen comes in after `was`. A right answer in step 1 changes nothing but its check. */
function entrance(was: State, now: State, afterHop: boolean): Entrance | null {
  const onQuestion = ({ view }: State) => view === 'question' || view === 'answer'
  if (was.step !== now.step || onQuestion(was) !== onQuestion(now)) return 'page'
  if (now.view === 'answer') return now.step === 3 ? 'meaning' : now.step === 1 && now.right ? null : 'answer'
  if (now.step !== 1) return 'nextQuestion'
  return afterHop ? 'nextWordAfterHop' : 'nextWord'
}

/** The row of levels, then the 3 steps and the result. The rules are in rules.ts. */
export function LevelCheck({ check, go: act, start = null, onStart, join, sectionRef }: CheckProps) {
  const landing = useRef<HTMLElement & HTMLDivElement & HTMLHeadingElement>(null)
  const quiz = useRef<HTMLDivElement>(null)
  const { step, view, at, word } = check
  const started = !start
  const [afterRight, setAfterRight] = useState(false)
  const noTapsUntil = useRef(0)
  const go = (action: Action) => {
    if (performance.now() < noTapsUntil.current) return
    setAfterRight(false)
    act(action)
  }
  // A right answer in step 1 stays on the button they pressed, and moves on by itself.
  const movesOn = step === 1 && view === 'answer' && check.right
  // A new gold level is gold in the rules at once, so it's never lost. On screen its stone stays white for HOLD, then hops.
  const [hopped, setHopped] = useState<State | null>(null)
  const hopping = check.newGold && hopped === check
  const waits = check.newGold && !hopping
  // In step 1 the next level's stone gets ready while the gold one lands.
  const [readyFor, setReadyFor] = useState<State | null>(null)
  const ready = hopping && readyFor === check && at < LEVELS.length - 1

  // The focus follows the screen, and in a low window so does the page. On a phone the first question is there from the start, and then nothing moves.
  const screen = started ? `${step} ${view} ${at} ${word}` : 'start'
  const last = useRef({ screen, check })
  useLayoutEffect(() => {
    const was = last.current
    if (was.screen === screen) return
    last.current = { screen, check }
    const how = was.screen === 'start' ? 'open' : entrance(was.check, check, hopped === was.check)
    if (how) enter(quiz.current, how)
    if (movesOn) return
    landing.current?.focus({ preventScroll: true })
    scrollToStart(quiz.current)
  }, [screen, movesOn, check, hopped])
  useEffect(() => {
    if (!waits) return
    const timer = setTimeout(() => setHopped(check), HOLD)
    return () => clearTimeout(timer)
  }, [waits, check])
  useEffect(() => {
    if (!hopping || step !== 1) return
    const timer = setTimeout(() => setReadyFor(check), readyTime())
    return () => clearTimeout(timer)
  }, [hopping, step, check])
  useEffect(() => {
    if (!movesOn || waits) return
    const timer = setTimeout(() => {
      noTapsUntil.current = performance.now() + NO_TAPS_FOR
      setAfterRight(true)
      act({ type: 'next' })
    }, hopping ? hopTime() : HOLD)
    return () => clearTimeout(timer)
  }, [movesOn, waits, hopping, at, word, act])

  // What's on screen, for layout.css.
  const looks = !started ? 'op' : view === 'between' || view === 'result' ? view : `s${step}`
  return (
    <section className={`quiz ${looks}`} ref={sectionRef} tabIndex={-1} aria-label="Find your level">
      <div className={onStart ? 'lsn tostart' : 'lsn'} ref={quiz} onClick={onStart}>
        {started && (
          <p className="ltop">
            <span>Find your level</span>
            {view !== 'result' && <span className="of">Step {step} of 3</span>}
          </p>
        )}
        <Stair check={started ? check : null} gold={waits ? at : check.gold} hopping={hopping ? at : null} ready={ready} />
        {start ?? <Screen state={check} go={go} landing={landing} afterRight={afterRight} join={join} />}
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

/** For screen readers: what the last answer was, before the new screen. */
const SaysRight = () => (
  <>
    <span className="only">Right.</span>{' '}
  </>
)

function StepName({ state, landing, afterRight }: Omit<Props, 'go'> & Landing) {
  return (
    <h2 className="qh" ref={landing} tabIndex={-1}>
      {afterRight && <SaysRight />}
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

function ReadTheKanji({ state, go, landing, afterRight }: Props & Landing) {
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
      <StepName state={state} landing={landing} afterRight={afterRight} />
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

/**
 * A card that is taller than its room scrolls. It marks its area while it does (data-scrolls), and the sides where there's
 * more to see (data-up, data-down): layout.css fades those edges, as the app's scroll views do.
 */
function useScrollEdges(shown: boolean) {
  const area = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = area.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const mark = () => {
      el.toggleAttribute('data-scrolls', el.scrollHeight - el.clientHeight > 1)
      el.toggleAttribute('data-up', el.scrollTop > 1)
      el.toggleAttribute('data-down', el.scrollTop < el.scrollHeight - el.clientHeight - 1)
    }
    // data-scrolls changes the room, so look again once it's set.
    const update = () => {
      mark()
      mark()
    }
    update()
    el.addEventListener('scroll', mark, { passive: true })
    const resized = new ResizeObserver(update)
    resized.observe(el)
    if (el.firstElementChild) resized.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', mark)
      resized.disconnect()
    }
  }, [shown])
  return area
}

/** "Say" or "Not": a line that breaks only between phrases, with what changed underlined. */
function Line({ phrases, soft = false }: { phrases: Phrase[]; soft?: boolean }) {
  return (
    <span className={soft ? 'gj nt' : 'gj'} lang="ja">
      {phrases.map((phrase, i) => (
        <Fragment key={i}>
          <span className="nb">
            {phrase.map((part, j) => {
              const letters = part.reading ? <Japanese parts={[part]} /> : part.text
              return part.changed ? (
                <span className="hl" key={j}>
                  {letters}
                </span>
              ) : (
                <Fragment key={j}>{letters}</Fragment>
              )
            })}
          </span>
          <wbr />
        </Fragment>
      ))}
    </span>
  )
}

function FindTheMistake({ state, go, landing }: Props & Landing) {
  const q = MISTAKES[state.at]
  const area = useScrollEdges(state.view === 'answer')
  if (state.view === 'answer') {
    const { say, not } = sayNot(q)
    const yours = state.tapped !== null && !state.right ? bare(q.pieces[state.tapped]) : null
    // The app's answer page, with the grammar pages' "Say" and "Not".
    return (
      <>
        <div className="mid ap" ref={area}>
          <section className="card tc ac ahero" ref={landing} tabIndex={-1}>
            <div className="ah1">
              <h3>
                {state.right && <Check label="Right" />}
                Right answer
              </h3>
              <div className="gx">
                <div className="gsl">
                  <small>Say</small>
                  <Line phrases={say} />
                  <small className="nt">Not</small>
                  <Line phrases={not} soft />
                </div>
              </div>
            </div>
            <div className="ah2 albl">
              {yours && (
                <section className="ar big yr">
                  <h3>Your answer</h3>
                  <div>
                    <span className="av">
                      <span className="aj">
                        <Japanese parts={yours} />
                      </span>
                    </span>
                  </div>
                </section>
              )}
              <section className="ar">
                <h3>How to use</h3>
                <div>
                  <Reason parts={q.why} />
                </div>
              </section>
            </div>
          </section>
        </div>
        <Next go={go} />
      </>
    )
  }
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

function Between({ state, go, landing, afterRight }: Props & Landing) {
  const level = levelToShow(state)
  const kanjiOnly = closerTo(state) !== null
  return (
    <>
      <div className="mid">
        <h2 className="res" ref={landing} tabIndex={-1}>
          {afterRight && <SaysRight />}
          Your {kanjiOnly ? 'kanji level' : 'level'} after step {state.step}: {level === 0 ? 'beginner' : about(level)}
        </h2>
      </div>
      <Next go={go}>Next: {NAMES[(state.step + 1) as Step]}</Next>
    </>
  )
}

function Result({ state, go, landing, join }: Props & Landing) {
  const level = levelToShow(state)
  const rest = closerTo(state)
  const start = START_KANJI.find((s) => s.level === startLevelAfter(level))!
  return (
    <>
      <div className="mid end">
        <h2 className="res" ref={landing} tabIndex={-1}>
          {level === 0 ? 'You’re a beginner' : `Your ${rest === null ? 'level' : 'kanji level'} is ${about(level)}`}
        </h2>
        <div className="card">
          <b>{level === 0 ? 'You can start with kana\u00a0or\u00a0N5' : `You can start with ${start.level}${rest === null ? '' : ' kanji'}`}</b>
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
        <p className="says">
          {rest === null ? 'In the app, your lessons start at your level.' : `${state.levels[1] === null ? 'With sentences, you’re' : 'Your grammar is'} closer to ${LEVELS[rest - 1]}.`}
        </p>
        {join && (
          <button type="button" className="btn" onClick={join.go}>
            {join.words}
          </button>
        )}
        <button type="button" className="btn2" onClick={() => go({ type: 'again' })}>
          Try again
        </button>
      </div>
    </>
  )
}
