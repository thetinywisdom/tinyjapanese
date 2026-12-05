import course from '@/content/course'
import { placementStage, suggestStart, PASS_MARK, STAGE_SIZE } from './placement'
import { seeded } from './random'

test('the kana stage asks 8 different kana, half of each script, each with its sound among four', () => {
  const qs = placementStage('kana', course, seeded(1))
  expect(qs).toHaveLength(STAGE_SIZE)
  expect(new Set(qs.map((q) => q.prompt)).size).toBe(8)
  expect(qs.filter((q) => /^[ぁ-ゖ]+$/.test(q.prompt))).toHaveLength(4)
  expect(qs.filter((q) => /^[ァ-ヶ]+$/.test(q.prompt))).toHaveLength(4)
  for (const q of qs) {
    expect(q.choices).toHaveLength(4)
    expect(new Set(q.choices).size).toBe(4)
    expect(q.choices).toContain(q.answer)
  }
})

test('a kanji stage asks 8 kanji of that level, each with its meaning among four', () => {
  const qs = placementStage('N5', course, seeded(2))
  expect(qs).toHaveLength(8)
  for (const q of qs) {
    const k = course.kanji.find((x) => x.char === q.prompt)!
    expect(k.level).toBe('N5')
    expect(q.answer).toBe(k.meaning)
    expect(q.choices).toContain(k.meaning)
  }
})

test('the suggestion is the first stage below the pass mark', () => {
  expect(PASS_MARK).toBe(6)
  expect(suggestStart([{ stage: 'kana', right: 5 }])).toEqual({ start: 'kana', passedAll: false })
  expect(
    suggestStart([
      { stage: 'kana', right: 6 },
      { stage: 'N5', right: 2 },
    ]),
  ).toEqual({ start: 'N5', passedAll: false })
  expect(
    suggestStart([
      { stage: 'kana', right: 8 },
      { stage: 'N5', right: 8 },
    ]),
  ).toEqual({ start: 'N5', passedAll: true })
})
