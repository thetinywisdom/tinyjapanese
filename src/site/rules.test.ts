import { describe, expect, it } from 'vitest'
import { closerTo, FIRST, type Action, type Check, levelToShow, next, overallLevel, startLevelAfter } from './rules'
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

/** Reads `levels` sentences in step 3, then not the next one. */
const step3 = (levels: number, from: Check) => run([...times(levels, READ, NEXT), ...(levels === 5 ? [] : [NOT_YET, NEXT])], from)
/** Misses step 2 until it ends. */
const missStep2 = (from: Check) => {
  let s = from
  while (s.view === 'question') s = next(next(s, NOT_SURE), NEXT)
  return s
}

describe('gold', () => {
  it('comes in step 1 when both words of a level are right, with the answer itself', () => {
    let s = next(FIRST, { type: 'pick', reading: 'でんしゃ' })
    expect(s.gold).toBe(0)
    s = run([NEXT, { type: 'pick', reading: 'がっこう' }], s)
    expect(s).toMatchObject({ view: 'answer', gold: 1 })
  })

  it('stays after "Skip step" in the middle of step 1, and counts', () => {
    let s: Check = FIRST
    for (let i = 0; i < 4; i++) s = run([{ type: 'pick', reading: WORDS[s.at][s.word].right }, NEXT], s)
    s = next(s, SKIP)
    expect(s).toMatchObject({ step: 2, gold: 2, levels: [null, null, null] })
    s = missStep2(s)
    expect(levelToShow(s)).toBe(2)
    expect(levelToShow(step3(0, next(s, NEXT)))).toBe(2)
  })

  it('never comes from step 2 alone, whose level still shows until step 3', () => {
    let s = next(FIRST, SKIP)
    for (let i = 0; i < 3; i++) s = next(find(s), NEXT)
    s = next(miss(s), NEXT)
    expect(s).toMatchObject({ view: 'between', gold: 0, levels: [null, 3, null] })
    expect(levelToShow(s)).toBe(3)
    s = step3(2, next(s, NEXT))
    expect(s).toMatchObject({ view: 'result', gold: 2 })
    expect(levelToShow(s)).toBe(2)
  })

  it('needs two steps that agree after step 1', () => {
    let s = next(step1(1), NEXT)
    for (let i = 0; i < 3; i++) s = next(find(s), NEXT)
    expect(s.gold).toBe(1)
    s = next(next(miss(s), NEXT), NEXT)
    expect(s).toMatchObject({ step: 3, gold: 1, levels: [1, 3, null] })
    s = run([READ, NEXT, READ], s)
    expect(s.gold).toBe(2)
    expect(step3(3, next(s, NEXT)).gold).toBe(3)
  })

  it('comes from step 3 alone when no other step is finished', () => {
    expect(step3(3, run([SKIP, SKIP]))).toMatchObject({ view: 'result', gold: 3 })
  })

  it('stays when a step is done again, and goes away only on "Start again"', () => {
    const again = run([NEXT, BACK], step1(3))
    expect(again).toMatchObject({ step: 1, gold: 3, levels: [null, null, null] })
    expect(step1(1, again).gold).toBe(3)
    expect(next(again, { type: 'again' }).gold).toBe(0)
  })

  it('never goes down or jumps, and always gives the level of the title, in 3000 random games', () => {
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let game = 0; game < 3000; game++) {
      let s: Check = FIRST
      let simple = true
      const skill = random()
      for (let i = 0; i < 200 && s.view !== 'result'; i++) {
        const right = random() < skill
        const way = random()
        const action: Action =
          s.view !== 'question' ? NEXT
          : way < 0.03 ? SKIP
          : way < 0.05 ? BACK
          : s.step === 1 ? { type: 'pick', reading: right ? WORDS[s.at][s.word].right : 'x' }
          : s.step === 2 ? { type: 'tap', piece: right ? MISTAKES[s.at].mistake : -1 }
          : { type: 'canRead', yes: right }
        if (action === BACK || (action === SKIP && s.step === 1 && s.gold > 0)) simple = false
        const was = s
        s = next(s, action)
        expect(s.gold - was.gold === 0 || s.gold - was.gold === 1).toBe(true)
        if (s.view === 'between' && (s.step === 1 || s.levels[0] !== null)) expect(levelToShow(s)).toBe(s.gold)
      }
      expect(s.view).toBe('result')
      expect(levelToShow(s)).toBe(s.gold)
      // With nothing done twice or left in the middle: the middle one, or step 1's when that's higher.
      if (simple) expect(s.gold).toBe(Math.max(overallLevel(s.levels), s.levels[0] ?? 0))
    }
  })
})

describe('closerTo, when the kanji level is far above the rest', () => {
  it('is the level of the rest, from 2 levels apart, and never below N5', () => {
    const far = missStep2(next(step1(4), NEXT))
    expect(far).toMatchObject({ view: 'between', gold: 4, levels: [4, 0, null] })
    expect(closerTo(far)).toBe(1)
    const end = step3(2, next(far, NEXT))
    expect(end).toMatchObject({ view: 'result', levels: [4, 0, 2] })
    expect(closerTo(end)).toBe(2)
  })

  it('is null when the rest is 1 level below', () => {
    expect(closerTo(step3(1, next(missStep2(next(step1(2), NEXT)), NEXT)))).toBeNull()
  })

  it('is null after step 1 and while they’re answering', () => {
    expect(closerTo(step1(4))).toBeNull()
    expect(closerTo(next(step1(4), NEXT))).toBeNull()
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
