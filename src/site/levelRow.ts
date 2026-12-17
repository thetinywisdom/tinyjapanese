import { WORDS } from './content'
import type { Part } from './furigana'
import { LEVELS, levelToShow, type Check } from './rules'

/**
 * The row of 5 tiles, one for each level, as on the app's first visit. It fills in with each answer.
 * - new: not reached yet
 * - asked: the question on screen is from this level
 * - learning: missed in step 1, or where they can start
 * - passed: above the gold, on the way through a step or found only in step 2
 * - gold: passed for good
 */
export type Look = 'new' | 'asked' | 'learning' | 'passed' | 'gold'
export type Tile = {
  level: string
  look: Look
  /** The level's own kanji. `word` takes its place in step 1. */
  kanji: string
  word?: Part[]
  /** Gold, and asked about again: it tilts like every stone that's being asked. */
  tilted: boolean
  /** Too far from the middle to show. */
  hidden: boolean
}
/** one: big, with the word they're asked about in the middle. few: small. all: big, with all 5 levels. */
export type Row = { size: 'one' | 'few' | 'all'; middle: number; tiles: Tile[] }

const KANJI = ['日', '花', '馬', '森', '豪']
const CENTRE = 2

/** `check` is null on the opening. `gold`: how many levels show gold, as a new one stays white until it lands. `ready`: the stone of the next level is already white, with its first word. */
export function tileRow(check: Check | null, gold = check?.gold ?? 0, ready = false): Row {
  const playing = check?.view === 'question' || check?.view === 'answer'
  const answered = check?.view === 'answer'
  const missed = playing && check.step === 1 && answered && !check.right
  const size = !playing ? 'all' : check.step === 1 && !missed ? 'one' : 'few'
  const middle = check && size === 'one' ? check.at : CENTRE
  // How many levels are filled in. Step 2 can go down, and then only what they passed counts.
  const filled = !check ? 0 : !playing ? levelToShow(check) : check.step === 2 && check.direction < 0 ? check.passed : check.at

  const isNext = (n: number) => ready && n === check!.at + 1

  const look = (n: number): Look => {
    if (isNext(n)) return 'asked'
    if (n < gold) return 'gold'
    if (playing && n === check.at) return missed ? 'learning' : 'asked'
    if (n < filled) return 'passed'
    return check?.view === 'result' && n === filled ? 'learning' : 'new'
  }
  const bare = (parts: Part[]): Part[] => [{ text: parts.map((part) => part.text).join('') }]
  const word = (n: number): Part[] | undefined => {
    if (!check || size !== 'one') return undefined
    if (isNext(n)) return bare(WORDS[n][0].word)
    if (n > check.at) return undefined
    if (n < check.at) return WORDS[n][1].word
    const asked = WORDS[n][check.word].word
    return answered ? asked : bare(asked)
  }
  return {
    size,
    middle,
    tiles: LEVELS.map((level, n) => ({ level, look: look(n), kanji: KANJI[n], word: word(n), tilted: n < gold && check?.view === 'question' && n === check.at, hidden: Math.abs(n - middle) > 2 })),
  }
}
