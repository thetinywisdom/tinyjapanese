import { WORDS } from './content'
import type { Part } from './furigana'
import { LEVELS, overallLevel, type Check } from './rules'

/**
 * The row of 5 tiles, one for each level, as on the app's first visit. It fills in with each answer.
 * - new: not reached yet
 * - asked: the question on screen is from this level
 * - learning: missed in step 1, or where they can start
 * - passed
 */
export type Look = 'new' | 'asked' | 'learning' | 'passed'
export type Tile = {
  level: string
  look: Look
  /** The level's own kanji. `word` takes its place in step 1. */
  kanji: string
  word?: Part[]
  /** Too far from the middle to show. */
  hidden: boolean
}
/** one: big, with the word they're asked about in the middle. few: small. all: big, with all 5 levels. */
export type Row = { size: 'one' | 'few' | 'all'; middle: number; tiles: Tile[] }

const KANJI = ['日', '花', '馬', '森', '豪']
const CENTRE = 2

/** `check` is null on the opening. */
export function tileRow(check: Check | null): Row {
  const playing = check?.view === 'question' || check?.view === 'answer'
  const answered = check?.view === 'answer'
  const missed = playing && check.step === 1 && answered && !check.right
  const size = !playing ? 'all' : check.step === 1 && !missed ? 'one' : 'few'
  const middle = check && size === 'one' ? check.at : CENTRE
  // How many levels are filled in. Step 2 can go down, and then only what they passed counts.
  const filled = !check ? 0 : !playing ? overallLevel(check.levels) : check.step === 2 && check.direction < 0 ? check.passed : check.at

  const look = (n: number): Look => {
    if (playing && n === check.at) return missed ? 'learning' : size === 'one' && answered ? 'passed' : 'asked'
    if (n < filled) return 'passed'
    return check?.view === 'result' && n === filled ? 'learning' : 'new'
  }
  const word = (n: number): Part[] | undefined => {
    if (!check || size !== 'one' || n > check.at) return undefined
    if (n < check.at) return WORDS[n][1].word
    const asked = WORDS[n][check.word].word
    return answered ? asked : [{ text: asked.map((part) => part.text).join('') }]
  }
  return {
    size,
    middle,
    tiles: LEVELS.map((level, n) => ({ level, look: look(n), kanji: KANJI[n], word: word(n), hidden: Math.abs(n - middle) > 2 })),
  }
}
