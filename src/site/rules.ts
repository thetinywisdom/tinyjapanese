import { MISTAKES, WORDS } from './content'

/**
 * The rules of "Find your level", with no looks and no timers.
 * Levels in a result count up from 0: 0 is below N5, 1 is N5, 5 is N1.
 */

export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const
const TOP = LEVELS.length - 1

export type Step = 1 | 2 | 3
/** Each step's result. null: not finished, so it doesn't count. */
export type Levels = [number | null, number | null, number | null]

export type Check = {
  step: Step
  /** between: the result so far, after steps 1 and 2. result: the end. */
  view: 'question' | 'answer' | 'between' | 'result'
  /** The level of the question on screen: 0 is N5, 4 is N1. */
  at: number
  /** Step 1 has 2 words for each level. */
  word: 0 | 1
  right: boolean
  /** Step 1: the reading they picked. null after "Not sure". */
  picked: string | null
  /** Step 2: the piece they tapped. null after "Not sure". */
  tapped: number | null
  /** The highest level passed in this step so far. */
  passed: number
  /** Step 2: which way it's going. */
  direction: -1 | 0 | 1
  levels: Levels
  /** How many levels are gold, from N5 up. It only goes up: a level they passed is never taken back. Only "Start again" clears it. */
  gold: number
  /** The answer on screen is the one that turned its level gold. */
  newGold: boolean
}

export type Action =
  | { type: 'pick'; reading: string }
  | { type: 'tap'; piece: number }
  | { type: 'canRead'; yes: boolean }
  | { type: 'notSure' | 'next' | 'back' | 'skip' | 'again' }

const QUESTION = { view: 'question', word: 0, right: false, picked: null, tapped: null, newGold: false } as const

/** Opens a step from its start and drops its old result. Step 2 starts at the level from step 1. */
function open(step: Step, old: Levels, gold: number): Check {
  const levels = old.map((l, i) => (i === step - 1 ? null : l)) as Levels
  return { ...QUESTION, step, at: step === 2 ? Math.max(0, (levels[0] ?? 0) - 1) : 0, passed: 0, direction: 0, levels, gold }
}

export const FIRST: Check = open(1, [null, null, null], 0)

/** Ends a step with the level it reached. */
function end(s: Check): Check {
  const levels = s.levels.map((l, i) => (i === s.step - 1 ? s.passed : l)) as Levels
  return { ...s, view: s.step === 3 ? 'result' : 'between', levels, newGold: false }
}

/**
 * A level turns gold when step 1 passes it, or when two steps agree: this one and another finished one.
 * Step 2 alone is too easy to guess. Step 3 alone counts, as there's nothing else to go by.
 */
function turnsGold(s: Check): boolean {
  if (s.step === 1) return true
  const others = s.levels.filter((l, i) => l !== null && i !== s.step - 1) as number[]
  return others.some((l) => l > s.at) || (s.step === 3 && others.length === 0)
}

function answer(s: Check, right: boolean, shown: Partial<Pick<Check, 'picked' | 'tapped'>> = {}): Check {
  // In step 1 a level is passed only when its second word is right too.
  const passes = right && (s.step !== 1 || s.word === 1)
  const newGold = passes && s.at >= s.gold && turnsGold(s)
  return {
    ...s,
    ...shown,
    view: 'answer',
    right,
    passed: passes ? Math.max(s.passed, s.at + 1) : s.passed,
    gold: newGold ? s.at + 1 : s.gold,
    newGold,
  }
}

function afterAnswer(s: Check): Check {
  if (s.step === 1 && s.right && s.word === 0) return { ...s, ...QUESTION, word: 1 }
  if (s.step === 2) {
    const direction = s.right ? 1 : -1
    const turned = s.direction !== 0 && s.direction !== direction
    const at = s.at + direction
    return turned || at < 0 || at > TOP ? end(s) : { ...s, ...QUESTION, at, direction }
  }
  return !s.right || s.at === TOP ? end(s) : { ...s, ...QUESTION, at: s.at + 1 }
}

export function next(s: Check, action: Action): Check {
  const asking = s.view === 'question'
  switch (action.type) {
    case 'pick':
      return asking && s.step === 1 ? answer(s, action.reading === WORDS[s.at][s.word].right, { picked: action.reading }) : s
    case 'tap':
      return asking && s.step === 2 ? answer(s, action.piece === MISTAKES[s.at].mistake, { tapped: action.piece }) : s
    case 'canRead':
      return asking && s.step === 3 ? answer(s, action.yes) : s
    case 'notSure':
      return asking && s.step !== 3 ? answer(s, false) : s
    case 'next':
      if (s.view === 'answer') return afterAnswer(s)
      return s.view === 'between' ? open((s.step + 1) as Step, s.levels, s.gold) : s
    case 'back':
      return asking && s.step > 1 ? open((s.step - 1) as Step, s.levels, s.gold) : s
    case 'skip':
      return asking && s.step < 3 ? open((s.step + 1) as Step, s.levels, s.gold) : s
    case 'again':
      return FIRST
  }
}

/** 3 steps done: the middle one. 2: the lower one. 1: that one. None: 0. */
export function overallLevel(levels: Levels): number {
  const done = levels.filter((l) => l !== null).sort((a, b) => a - b)
  return (done.length === 3 ? done[1] : done[0]) ?? 0
}

/** The level the page shows: the gold ones. After step 2 with step 1 not finished nothing new is gold yet, so step 2's own level shows when it's higher. */
export function levelToShow({ step, view, levels, gold }: Check): number {
  return view === 'between' && step === 2 && levels[0] === null ? Math.max(gold, levels[1] ?? 0) : gold
}

/** Step 1 only asks for kanji. When it's 2 or more levels above the rest, the page says "kanji level" and gives the level of the rest too: this one. Otherwise null. */
export function closerTo({ step, view, levels, gold }: Check): number | null {
  if (view !== 'result' && !(view === 'between' && step === 2)) return null
  const rest = overallLevel(levels)
  return gold - rest >= 2 ? Math.max(1, rest) : null
}

/** Where they can start: the level after the result. After N1 it stays N1. */
export const startLevelAfter = (result: number) => LEVELS[Math.min(result, TOP)]
