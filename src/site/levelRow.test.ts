import { describe, expect, it } from 'vitest'
import { plain } from './furigana'
import { FIRST, next, type Action, type Check } from './rules'
import { tileRow } from './levelRow'

const run = (actions: Action[], from: Check = FIRST) => actions.reduce(next, from)
const NEXT: Action = { type: 'next' }
const NOT_SURE: Action = { type: 'notSure' }
const SKIP: Action = { type: 'skip' }
const pick = (reading: string): Action => ({ type: 'pick', reading })
const looks = (check: Check | null) => tileRow(check).tiles.map((t) => t.look).join(' ')
const texts = (check: Check | null) => tileRow(check).tiles.map((t) => (t.word ? plain(t.word) : t.kanji)).join(' ')

describe('the row of tiles', () => {
  it('shows all 5 levels on the opening, none reached', () => {
    expect(tileRow(null)).toMatchObject({ size: 'all', middle: 2 })
    expect(looks(null)).toBe('new new new new new')
    expect(texts(null)).toBe('日 心 馬 児 豪')
    expect(tileRow(null).tiles.map((t) => t.level)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1'])
  })

  it('asks about the word on its tile in step 1, with no reading until they answer', () => {
    const asked = tileRow(FIRST)
    expect(asked).toMatchObject({ size: 'one', middle: 0 })
    expect(looks(FIRST)).toBe('asked new new new new')
    expect(asked.tiles[0].word).toEqual([{ text: '電車' }])
    expect(asked.tiles.map((t) => t.hidden)).toEqual([false, false, false, true, true])
  })

  it('shows the reading on a right answer, and stays white', () => {
    const right = run([pick('でんしゃ')])
    expect(looks(right)).toBe('asked new new new new')
    expect(tileRow(right).tiles[0].word).toEqual([{ text: '電車', reading: 'でんしゃ' }])
  })

  it('keeps a passed level’s last word, and moves the next level to the middle', () => {
    const n4 = run([pick('でんしゃ'), NEXT, pick('がっこう'), NEXT])
    expect(tileRow(n4).middle).toBe(1)
    expect(looks(n4)).toBe('gold asked new new new')
    expect(texts(n4)).toBe('学校 台風 馬 児 豪')
  })

  it('makes room for the reason after another answer', () => {
    const missed = run([NOT_SURE])
    expect(tileRow(missed)).toMatchObject({ size: 'few', middle: 2 })
    expect(looks(missed)).toBe('learning new new new new')
    expect(texts(missed)).toBe('日 心 馬 児 豪')
  })

  it('marks the level of the question in steps 2 and 3', () => {
    const found = run([SKIP, { type: 'tap', piece: 5 }, NEXT])
    expect(tileRow(found).size).toBe('few')
    expect(looks(found)).toBe('passed asked new new new')
    expect(looks(run([SKIP, SKIP, { type: 'canRead', yes: true }, NEXT]))).toBe('gold asked new new new')
  })

  it('fills in only what they passed when step 2 goes down', () => {
    // Starts at N3 after step 1, and misses it: N4 and N5 aren't passed in this step yet.
    const down = run([NOT_SURE, NEXT], { ...FIRST, step: 2, at: 2 })
    expect(down).toMatchObject({ view: 'question', at: 1, direction: -1 })
    expect(looks(down)).toBe('new asked new new new')
  })

  it('is gold from the second right word, or stays white until the page turns it gold', () => {
    const both = run([pick('でんしゃ'), NEXT, pick('がっこう')])
    expect(looks(both)).toBe('gold new new new new')
    expect(tileRow(both, 0).tiles[0].look).toBe('asked')
  })

  it('gets the next level’s stone ready, white and with its first word, while the new gold one lands', () => {
    const both = run([pick('でんしゃ'), NEXT, pick('がっこう')])
    expect(looks(both)).toBe('gold new new new new')
    const row = tileRow(both, 1, true)
    expect(row.tiles.map((t) => t.look).join(' ')).toBe('gold asked new new new')
    expect(row.tiles[1].word).toEqual([{ text: '台風' }])
    expect(row.middle).toBe(0)
  })

  it('keeps gold in the later steps, and only tilts it while its level is asked again', () => {
    const second = run([NEXT], { ...FIRST, view: 'between', levels: [2, null, null], gold: 2 })
    expect(second).toMatchObject({ step: 2, at: 1 })
    expect(looks(second)).toBe('gold gold new new new')
    expect(tileRow(second).tiles.map((t) => t.tilted)).toEqual([false, true, false, false, false])
    expect(tileRow(next(second, NOT_SURE)).tiles.map((t) => t.tilted)).toEqual([false, false, false, false, false])
  })

  it('shows a level found only in step 2 in blue, above the gold', () => {
    expect(looks({ ...FIRST, step: 2, view: 'between', levels: [null, 3, null], gold: 1 })).toBe('gold passed passed new new')
  })

  it('shows the level so far between steps, and where to start at the end', () => {
    expect(looks({ ...FIRST, view: 'between', levels: [2, null, null], gold: 2 })).toBe('gold gold new new new')
    const end = (level: number) => ({ ...FIRST, step: 3, view: 'result', levels: [level, level, level], gold: level }) as Check
    expect(tileRow(end(2)).size).toBe('all')
    expect(looks(end(2))).toBe('gold gold learning new new')
    expect(looks(end(0))).toBe('learning new new new new')
    expect(looks(end(5))).toBe('gold gold gold gold gold')
  })
})
