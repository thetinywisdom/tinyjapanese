import kana from '@/content/data/kana.json'
import kanji from '@/content/data/kanji.json'
import words from '@/content/data/words.json'
import { STAIR, START_TOTALS, stairResult } from './stair'

test('the start totals match the data', () => {
  expect(START_TOTALS.kana).toBe(kana.length)
  for (const level of ['N5', 'N4', 'N3'] as const)
    expect(START_TOTALS[level]).toBe((kanji as { level: string }[]).filter((k) => k.level === level).length)
})

test('every stone has its answer among three options', () => {
  for (const step of STAIR) {
    expect(step.options).toHaveLength(3)
    expect(step.options).toContain(step.answer)
  }
})

test('lessons start at the level of the first miss, N3 at most', () => {
  expect(stairResult(0)).toMatchObject({ start: 'kana', home: 0, capped: false })
  expect(stairResult(1)).toMatchObject({ start: 'kana', home: 1 })
  expect(stairResult(2)).toMatchObject({ start: 'N5', home: 2 })
  expect(stairResult(3)).toMatchObject({ start: 'N4', home: 3 })
  expect(stairResult(4)).toMatchObject({ start: 'N3', home: 4, capped: false })
  expect(stairResult(5)).toMatchObject({ start: 'N2', home: 5, capped: false })
  expect(stairResult(6)).toMatchObject({ start: 'N1', home: 6, capped: false })
  expect(stairResult(7)).toMatchObject({ start: 'N1', home: 6, capped: true, title: 'You can read N1 words' })
})

test('the sample tiles are in their start', () => {
  const ofLevel = (lv: string) => new Set((kanji as { char?: string; level: string }[]).filter((k) => k.level === lv).map((k) => k.char))
  for (const miss of [2, 3, 4]) {
    const r = stairResult(miss)
    const set = ofLevel(r.start)
    for (const c of r.sample) expect(set.has(c)).toBe(true)
  }
})

test('each word and its kanji belong to the level it stands for', () => {
  const rank = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 } as Record<string, number>
  const kanjiLevel = new Map((kanji as { char: string; level: string }[]).map((k) => [k.char, k.level]))
  for (const step of STAIR.slice(2)) {
    const word = (words as { word: string; reading: string; level: string }[]).find((w) => w.word === step.text)
    expect(word?.level).toBe(step.level)
    expect(word?.reading).toBe(step.answer)
    const levels = [...step.text].map((c) => rank[kanjiLevel.get(c)!])
    expect(Math.min(...levels)).toBe(rank[step.level])
  }
})
