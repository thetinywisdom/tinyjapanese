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

import { FORM_LEVEL, placedItems, scoreStage, stageItems, verbStage } from './placement'

test('a verb stage asks each form of its level once, with its form among four different choices', () => {
  const qs = verbStage('N5', seeded(3))
  expect(qs).toHaveLength(8)
  expect(new Set(qs.map((q) => q.itemId)).size).toBe(8)
  for (const q of qs) {
    expect(q.kind).toBe('verb')
    expect(FORM_LEVEL[q.itemId.slice(5) as keyof typeof FORM_LEVEL]).toBe('N5')
    expect(q.choices).toHaveLength(4)
    expect(new Set(q.choices).size).toBe(4)
    expect(q.choices).toContain(q.answer)
  }
})

test('passing a stage counts every item of it as learned, except the ones missed; a failed stage counts nothing', () => {
  const qs = verbStage('N5', seeded(4))
  const answers = qs.map((q, i) => (i < 6 ? q.answer : null))
  const passed = scoreStage('N5', qs, answers)
  expect(passed.right).toBe(6)
  const n4 = scoreStage('N4', verbStage('N4', seeded(5)), [])
  const placed = placedItems('verbs', [passed, n4])
  expect(placed.filter((id) => id.startsWith('form:'))).toHaveLength(6)
  expect(placed).not.toContain(qs[6].itemId)
  expect(placed.every((id) => stageItems('verbs', 'N5').includes(id))).toBe(true)
  expect(placedItems('kanji', [{ stage: 'N5', right: 8, missed: [] }])).toEqual([])
})

test("a form’s exceptions are placed with it, and stay to learn when it is missed", () => {
  const all = placedItems('verbs', [{ stage: 'N5', right: 8, missed: [] }])
  expect(all).toEqual(expect.arrayContaining(['form:masu', 'exception:suru', 'exception:kuru', 'form:te', 'exception:iku', 'exception:aru']))
  expect(all).not.toContain('exception:kureru')
  const missedTe = placedItems('verbs', [{ stage: 'N5', right: 7, missed: ['form:te'] }])
  expect(missedTe).not.toContain('exception:iku')
  expect(missedTe).toContain('exception:aru')
})
