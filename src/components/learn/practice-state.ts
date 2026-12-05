import { judgeReading, toAnswerKana } from '@/learn/answers'
import type { Question } from '@/learn/questions'

export type Phase =
  | { kind: 'ask'; note?: string }
  | { kind: 'right'; typed?: string; picked?: string }
  | { kind: 'how'; close: boolean; typed?: string; picked?: string }

export interface PracticeState {
  queue: Question[]
  pos: number
  phase: Phase
  missed: string[]
  done: boolean
}

export type PracticeAction = { type: 'submit'; text: string } | { type: 'pick'; choice: string } | { type: 'next' }

export const startPractice = (questions: Question[]): PracticeState => ({ queue: questions, pos: 0, phase: { kind: 'ask' }, missed: [], done: questions.length === 0 })

function advance(s: PracticeState): PracticeState {
  if (s.pos + 1 >= s.queue.length) return { ...s, done: true }
  return { ...s, pos: s.pos + 1, phase: { kind: 'ask' } }
}

function miss(s: PracticeState, phase: Phase): PracticeState {
  const q = s.queue[s.pos]
  return { ...s, phase, queue: [...s.queue, q], missed: s.missed.includes(q.itemId) ? s.missed : [...s.missed, q.itemId] }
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
    if (s.phase.kind !== 'ask' || q.type !== 'meaning') return s
    return a.choice === q.answer ? { ...s, phase: { kind: 'right', picked: a.choice } } : miss(s, { kind: 'how', close: false, picked: a.choice })
  }
  // submit: Enter in the reading field
  if (s.phase.kind === 'right') return advance(s)
  if (s.phase.kind !== 'ask' || q.type === 'meaning') return s
  const typed = toAnswerKana(a.text)
  if (!typed) return s
  const v = judgeReading(a.text, q)
  if (v.kind === 'right') return { ...s, phase: { kind: 'right', typed } }
  if (v.kind === 'other-reading' && q.type === 'reading')
    return { ...s, phase: { kind: 'ask', note: `That's a reading of ${q.kanji} too. In this word it's ${v.expected}.` } }
  return miss(s, { kind: 'how', close: v.kind === 'close', typed })
}

/** Right first time per item: false once any of the item's questions was missed. */
export function firstTry(s: PracticeState): Record<string, boolean> {
  return Object.fromEntries(s.queue.map((q) => [q.itemId, !s.missed.includes(q.itemId)]))
}
