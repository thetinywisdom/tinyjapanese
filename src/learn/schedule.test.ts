import type { ItemProgress } from '@/lib/progress/types'
import { DAY, isReady, itemState, learnAll, learnItem, pickRound, recall, reviewItem, fillLevel } from './schedule'

const t0 = Date.UTC(2026, 11, 5)

test('a just-learned item is ready again after one day', () => {
  const item = learnItem('kanji:日', t0)
  expect(item).toMatchObject({
    id: 'kanji:日',
    learnedAt: t0,
    intervalDays: 1,
    streak: 0,
    lapses: 0,
    lastReviewedAt: null,
    dueAt: t0 + DAY,
  })
  expect(isReady(item, t0 + DAY - 1)).toBe(false)
  expect(isReady(item, t0 + DAY + 1)).toBe(true)
})

test('right answers walk the gaps 1, 3, 7, 16, 35 days', () => {
  let item = learnItem('kanji:日', t0)
  let now = t0
  const gaps = []
  for (let i = 0; i < 4; i++) {
    now += item.intervalDays * DAY + 1
    item = reviewItem(item, true, now)
    gaps.push(item.intervalDays)
  }
  expect([1, ...gaps]).toEqual([1, 3, 7, 16, 35])
  expect(item.lastReviewedAt).toBe(now)
  expect(item.dueAt).toBe(now + 35 * DAY)
})

test('a miss shortens the gap without resetting it', () => {
  const at16: ItemProgress = { id: 'kanji:日', learnedAt: t0, dueAt: t0, intervalDays: 16, streak: 3, lapses: 0, lastReviewedAt: t0 }
  const after = reviewItem(at16, false, t0 + 16 * DAY)
  expect(after).toMatchObject({ intervalDays: 3, streak: 1, lapses: 1 })
})

test('states: learning under 21 days, well known from 21', () => {
  expect(itemState(undefined)).toBe('new')
  expect(itemState({ ...learnItem('a', t0), intervalDays: 16 })).toBe('learning')
  expect(itemState({ ...learnItem('a', t0), intervalDays: 35 })).toBe('known')
})

test('back after a long break: still a round of 10, most at risk first', () => {
  const now = t0 + 100 * DAY
  const items: ItemProgress[] = Array.from({ length: 60 }, (_, i) => ({
    id: `kanji:${i}`,
    learnedAt: t0,
    dueAt: t0,
    intervalDays: [1, 3, 7, 16, 35][i % 5],
    streak: i % 5,
    lapses: 0,
    lastReviewedAt: t0 + (i % 7) * DAY,
  }))
  const round = pickRound(items, now)
  expect(round).toHaveLength(10)
  const r = round.map((x) => recall(x, now))
  expect([...r].sort((a, b) => a - b)).toEqual(r)
  const lowest = Math.min(...items.map((x) => recall(x, now)))
  expect(r[0]).toBe(lowest)
})

test('nothing ready gives an empty round', () => {
  expect(pickRound([learnItem('kanji:日', t0)], t0 + 1)).toEqual([])
})

test('fill level: a fifth more at each step while learning, full once well known', () => {
  const at = (streak: number) => fillLevel({ ...learnItem('kanji:日', 0), streak })
  expect([0, 1, 2, 3, 4, 5, 6].map(at)).toEqual([1, 2, 3, 4, 5, 5, 5])
  expect(fillLevel(undefined)).toBe(0)
})

test('every review is counted, right or wrong', () => {
  const a = reviewItem(learnItem('kanji:日', 0), true, DAY)
  const b = reviewItem(a, false, 2 * DAY)
  expect([a.reviews, b.reviews]).toEqual([1, 2])
})

test('learning items never resets one already learned', () => {
  const old = { ...learnItem('kanji:一', 0), streak: 3, intervalDays: 16 }
  const items = learnAll({ 'kanji:一': old }, ['kanji:一', 'kanji:二'], 5 * DAY)
  expect(items['kanji:一']).toBe(old)
  expect(items['kanji:二']).toEqual(learnItem('kanji:二', 5 * DAY))
})

import { pickRound as pick, placeAll, placeItem, PLACED_SPREAD_DAYS } from './schedule'

test('a placed item is mastered and not due for weeks; a batch comes back a few at a time', () => {
  const now = Date.UTC(2026, 0, 1)
  const item = placeItem('form:te', now)
  expect(itemState(item)).toBe('known')
  expect(fillLevel(item)).toBe(5)
  expect(isReady(item, now + 70 * DAY)).toBe(false)
  const ids = Array.from({ length: 40 }, (_, i) => `grammar:p${i}`)
  const items = placeAll({ 'grammar:p0': learnItem('grammar:p0', now) }, ids, now)
  // One already learned keeps its progress.
  expect(items['grammar:p0'].streak).toBe(0)
  const ready = (days: number) => pick(Object.values(items).filter((i) => i.id !== 'grammar:p0'), now + days * DAY, 100).length
  expect(ready(10)).toBe(0)
  expect(ready(30)).toBeGreaterThan(0)
  expect(ready(30)).toBeLessThan(ids.length / 2)
  expect(ready(75 + PLACED_SPREAD_DAYS)).toBe(39)
})
