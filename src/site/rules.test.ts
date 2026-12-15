import { describe, expect, it } from 'vitest'
import { FIRST, type Action, type Check, next, overallLevel, startLevelAfter } from './rules'
import { MISTAKES, WORDS } from './content'

const run = (actions: Action[], from: Check = FIRST) => actions.reduce(next, from)
const times = (n: number, ...a: Action[]) => Array.from({ length: n }, () => a).flat()

const NEXT: Action = { type: 'next' }
const NOT_SURE: Action = { type: 'notSure' }
const SKIP: Action = { type: 'skip' }
const BACK: Action = { type: 'back' }
const READ: Action = { type: 'canRead', yes: true }
const NOT_YET: Action = { type: 'canRead', yes: false }

/** Answers step 1 right for `levels` levels, then misses. */
const step1 = (levels: number, from: Check = FIRST) => {
  let s = from
  for (let i = 0; i < levels * 2; i++) s = run([{ type: 'pick', reading: WORDS[s.at][s.word].right }, NEXT], s)
  return levels === 5 ? s : run([NOT_SURE, NEXT], s)
}
const find = (s: Check) => next(s, { type: 'tap', piece: MISTAKES[s.at].mistake })
const miss = (s: Check) => next(s, { type: 'tap', piece: MISTAKES[s.at].mistake === 0 ? 1 : 0 })

describe('step 1, read the kanji', () => {
  it('starts with the first N5 word', () => {
    expect(FIRST).toMatchObject({ step: 1, view: 'question', at: 0, word: 0 })
  })

  it('shows the second word of the same level after a right answer', () => {
    const s = run([{ type: 'pick', reading: 'でんしゃ' }])
    expect(s).toMatchObject({ view: 'answer', right: true, picked: 'でんしゃ' })
    expect(next(s, NEXT)).toMatchObject({ view: 'question', at: 0, word: 1, picked: null })
  })

  it('goes up a level when both words are right', () => {
    expect(run([{ type: 'pick', reading: 'でんしゃ' }, NEXT, { type: 'pick', reading: 'がっこう' }, NEXT])).toMatchObject({ view: 'question', at: 1, word: 0 })
  })

  it('ends on a wrong answer, at the last level with both words right', () => {
    const s = step1(1)
    expect(s).toMatchObject({ step: 1, view: 'between', levels: [1, null, null] })
  })

  it('counts a level with one word right and one wrong as not read', () => {
    const s = run([{ type: 'pick', reading: 'でんしゃ' }, NEXT, { type: 'pick', reading: 'がくこう' }])
    expect(s).toMatchObject({ view: 'answer', right: false, picked: 'がくこう' })
    expect(next(s, NEXT).levels[0]).toBe(0)
  })

  it('counts "Not sure" as a miss, with nothing picked', () => {
    expect(next(FIRST, NOT_SURE)).toMatchObject({ view: 'answer', right: false, picked: null })
  })

  it('ends after N1 with both words right', () => {
    expect(step1(5)).toMatchObject({ view: 'between', levels: [5, null, null] })
  })

  it('takes one answer for each word', () => {
    const s = next(FIRST, { type: 'pick', reading: 'てんしゃ' })
    expect(next(s, { type: 'pick', reading: 'でんしゃ' })).toBe(s)
  })
})

describe('step 2, find the mistake', () => {
  it('starts at the level from step 1', () => {
    expect(next(step1(3), NEXT)).toMatchObject({ step: 2, view: 'question', at: 2 })
  })

  it('starts at N5 when step 1 came out below N5, or was skipped', () => {
    expect(next(step1(0), NEXT)).toMatchObject({ step: 2, at: 0 })
    expect(next(FIRST, SKIP)).toMatchObject({ step: 2, at: 0, levels: [null, null, null] })
  })

  it('goes up until one is missed', () => {
    let s = next(step1(2), NEXT)
    s = next(find(s), NEXT)
    expect(s).toMatchObject({ view: 'question', at: 2 })
    s = next(miss(s), NEXT)
    expect(s).toMatchObject({ view: 'between', levels: [2, 2, null] })
  })

  it('goes down until one is found', () => {
    let s = next(step1(3), NEXT)
    s = next(miss(s), NEXT)
    expect(s).toMatchObject({ view: 'question', at: 1 })
    s = next(find(s), NEXT)
    expect(s).toMatchObject({ view: 'between', levels: [3, 2, null] })
  })

  it('stops at N5 with nothing found, and at N1 when it is found', () => {
    expect(next(miss(next(FIRST, SKIP)), NEXT)).toMatchObject({ view: 'between', levels: [null, 0, null] })
    expect(next(find(next(step1(5), NEXT)), NEXT)).toMatchObject({ view: 'between', levels: [5, 5, null] })
  })

  it('remembers the tapped piece, and nothing after "Not sure"', () => {
    const s = next(FIRST, SKIP)
    expect(miss(s)).toMatchObject({ view: 'answer', right: false, tapped: 0 })
    expect(next(s, NOT_SURE)).toMatchObject({ view: 'answer', right: false, tapped: null })
  })
})

describe('step 3, can you read the sentence?', () => {
  const third = run([SKIP, SKIP])

  it('starts at N5 and goes up with each sentence read', () => {
    expect(third).toMatchObject({ step: 3, view: 'question', at: 0 })
    expect(run([READ, NEXT], third)).toMatchObject({ view: 'question', at: 1 })
  })

  it('ends at the first "Not yet", at the last sentence read', () => {
    expect(run([...times(2, READ, NEXT), NOT_YET, NEXT], third)).toMatchObject({ view: 'result', levels: [null, null, 2] })
  })

  it('ends after N1', () => {
    expect(run(times(5, READ, NEXT), third)).toMatchObject({ view: 'result', levels: [null, null, 5] })
  })

  it('can’t be skipped', () => {
    expect(next(third, SKIP)).toBe(third)
  })
})

describe('back and start again', () => {
  it('opens the step before from its start, without its old result', () => {
    const s = next(step1(2), NEXT)
    expect(next(s, BACK)).toMatchObject({ step: 1, view: 'question', at: 0, word: 0, levels: [null, null, null] })
  })

  it('starts step 2 from the step 1 result again', () => {
    let s = next(step1(2), NEXT)
    s = next(next(s, NOT_SURE), NEXT)
    s = next(next(s, NOT_SURE), NEXT)
    s = next(s, NEXT)
    expect(s).toMatchObject({ step: 3, levels: [2, 0, null] })
    expect(next(s, BACK)).toMatchObject({ step: 2, at: 1, levels: [2, null, null] })
  })

  it('has no step before step 1', () => {
    expect(next(FIRST, BACK)).toBe(FIRST)
  })

  it('doesn’t count a step that was left in the middle', () => {
    const s = run([{ type: 'pick', reading: 'でんしゃ' }, NEXT, { type: 'pick', reading: 'がっこう' }, NEXT, SKIP])
    expect(s.levels).toEqual([null, null, null])
  })

  it('clears everything on "Start again"', () => {
    expect(run([SKIP, SKIP, NOT_YET, NEXT, { type: 'again' }])).toEqual(FIRST)
  })
})

describe('overallLevel', () => {
  it('is the middle one of 3', () => {
    expect(overallLevel([2, 3, 2])).toBe(2)
    expect(overallLevel([5, 0, 3])).toBe(3)
  })
  it('is the lower one of 2', () => {
    expect(overallLevel([4, null, 2])).toBe(2)
  })
  it('is the only one, or 0 with none', () => {
    expect(overallLevel([null, 3, null])).toBe(3)
    expect(overallLevel([null, null, null])).toBe(0)
  })
})

describe('startLevelAfter', () => {
  it('is the level after the result, and N1 after N1', () => {
    expect([0, 1, 2, 3, 4, 5].map(startLevelAfter)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1', 'N1'])
  })
})
