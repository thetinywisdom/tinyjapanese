import type { StartLevel } from '@/lib/progress/types'

/**
 * The first visit’s level check: seven stones, one a level harder each, from the first kana up to N1.
 * The climb stops at the first miss (or "Not yet"), teaches that one, and lessons start at its level.
 */
export type StairStep = {
  /** What the learner is asked to read. */
  text: string
  /** The level it stands for, shown under its stone once read. */
  level: 'Hiragana' | 'Katakana' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
  options: string[]
  answer: string
  /** The romaji sound of a kana, or the meaning of a word: the teach card’s second line. */
  romaji?: string
  meaning?: string
}

// Each word is of its level in the app’s own data (src/content/data/words.json), and so are its kanji (a test checks):
// a learner who misses the N4 word starts with N4.

export const STAIR: StairStep[] = [
  { text: 'あ', level: 'Hiragana', options: ['o', 'a', 'me'], answer: 'a', romaji: 'a' },
  { text: 'カ', level: 'Katakana', options: ['ra', 'ka', 'wa'], answer: 'ka', romaji: 'ka' },
  { text: '毎日', level: 'N5', options: ['まいあさ', 'まいにち', 'なんにち'], answer: 'まいにち', meaning: 'every day' },
  { text: '運動', level: 'N4', options: ['うんてん', 'うんどう', 'うんよう'], answer: 'うんどう', meaning: 'exercise' },
  { text: '情報', level: 'N3', options: ['じょうほう', 'じょうぶ', 'しょうほう'], answer: 'じょうほう', meaning: 'information' },
  { text: '構造', level: 'N2', options: ['こうそう', 'こうぞく', 'こうぞう'], answer: 'こうぞう', meaning: 'structure' },
  { text: '頻繁', level: 'N1', options: ['ひんばん', 'ひんぱん', 'びんぱん'], answer: 'ひんぱん', meaning: 'frequent' },
]

/** The highest start is N1, the last stone. */
export const START_MAX = 6

/** How many tiles each start holds (src/content/data; a test keeps these in step). */
export const START_TOTALS = { kana: 208, N5: 80, N4: 166, N3: 367, N2: 363, N1: 1037 } as const

type Start = keyof typeof START_TOTALS

const START_OF: Start[] = ['kana', 'kana', 'N5', 'N4', 'N3', 'N2', 'N1']

/** A sample row for each start: five of its first tiles. */
export const SAMPLES: Record<Start, string> = { kana: 'あいうえお', N5: '一二三四五', N4: '習計研究試', N3: '政経議論際', N2: '竹虫林森玉', N1: '刀弓汽里矢' }

const TITLES = [
  'You’ve learned your first kana',
  'You can read hiragana',
  'You can read kana',
  'You can read N5 words',
  'You can read N4 words',
  'You can read N3 words',
  'You can read N2 words',
  'You can read N1 words',
]

export type StairResult = {
  title: string
  start: Start & StartLevel
  /** The stone the stair steps back to and rings: where lessons start. */
  home: number
  sample: string
  /** Whether the climb went past the highest start we have today. */
  capped: boolean
}

/** The result of a climb that stopped at stone `miss` (STAIR.length when every stone was read). */
export function stairResult(miss: number): StairResult {
  const home = Math.min(miss, START_MAX)
  const start = START_OF[home]
  return { title: TITLES[miss], start, home, sample: SAMPLES[start], capped: miss > START_MAX }
}
