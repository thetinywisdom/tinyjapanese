import { judgeReading, toAnswerKana } from '@/learn/answers'
import type { Question } from '@/learn/questions'

export type Phase =
  | { kind: 'ask'; note?: string }
  | { kind: 'right'; typed?: string; picked?: string; /** Right answers in a row, this one included. */ streak: number }
  | { kind: 'how'; close: boolean; typed?: string; picked?: string }

export interface PracticeState {
  queue: Question[]
  pos: number
  phase: Phase
  missed: string[]
  /** Right answers in a row; a miss starts it again. */
  streak: number
  done: boolean
}

export type PracticeAction = { type: 'submit'; text: string } | { type: 'pick'; choice: string } | { type: 'next' }

export const startPractice = (questions: Question[]): PracticeState => ({
  queue: questions,
  pos: 0,
  phase: { kind: 'ask' },
  missed: [],
  streak: 0,
  done: questions.length === 0,
})

function advance(s: PracticeState): PracticeState {
  if (s.pos + 1 >= s.queue.length) return { ...s, done: true }
  return { ...s, pos: s.pos + 1, phase: { kind: 'ask' } }
}

function right(s: PracticeState, answer: { typed?: string; picked?: string }): PracticeState {
  const streak = s.streak + 1
  return { ...s, streak, phase: { kind: 'right', ...answer, streak } }
}

function miss(s: PracticeState, phase: Phase): PracticeState {
  const q = s.queue[s.pos]
  return { ...s, phase, streak: 0, queue: [...s.queue, q], missed: s.missed.includes(q.itemId) ? s.missed : [...s.missed, q.itemId] }
}

/**
 * One practice session. Every action is judged against the state it lands on,
 * so a second Enter can only move on from an answered question, never judge
 * or skip the next one.
 */
export function practiceReducer(s: PracticeState, a: PracticeAction): PracticeState {
  if (s.done) return s
  const q = s.queue[s.pos]
  if (a.type === 'next') return s.phase.kind === 'ask' ? s : advance(s)
  if (a.type === 'pick') {
    if (s.phase.kind !== 'ask' || (q.type !== 'meaning' && q.type !== 'kana-pick' && q.type !== 'grammar-blank')) return s
    return a.choice === q.answer ? right(s, { picked: a.choice }) : miss(s, { kind: 'how', close: false, picked: a.choice })
  }
  // submit: Enter in the reading field
  if (s.phase.kind === 'right') return advance(s)
  if (s.phase.kind !== 'ask' || q.type === 'meaning' || q.type === 'kana-pick' || q.type === 'grammar-blank') return s
  const typed = toAnswerKana(a.text)
  if (!typed) return s
  const v = judgeReading(a.text, q)
  if (v.kind === 'right') return right(s, { typed })
  if (v.kind === 'other-reading' && q.type === 'reading')
    return { ...s, phase: { kind: 'ask', note: `That’s a reading of ${q.kanji} too. In this word it’s ${v.expected}.` } }
  return miss(s, { kind: 'how', close: v.kind === 'close', typed })
}

/** Right first time per item: false once any of the item’s questions was missed. */
export function firstTry(s: PracticeState): Record<string, boolean> {
  return Object.fromEntries(s.queue.map((q) => [q.itemId, !s.missed.includes(q.itemId)]))
}

/** Review and practice rounds save as they go: leaving loses nothing. */
export const ROUND_LEAVE = "Everything you’ve answered so far is saved."
export const ROUND_WHAT = { title: 'Leave this round?', stay: 'Keep going', leave: 'Leave round' }
