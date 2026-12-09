import logic from './logic.js?raw'
import { STAIR } from '@/learn/stair'

// The landing page's level check keeps its own copies of the app's stair (src/learn/stair.ts).
// They must ask the same words, with the same options and answers, or the two checks drift apart.

test('the landing stair matches the app stair', () => {
  const json = logic.match(/var LV_STAIR = (\[.*?\]);/)?.[1]
  expect(json).toBeDefined()
  expect(JSON.parse(json!)).toEqual(STAIR)
})

test('the landing level check asks the same stones', () => {
  const list = logic.match(/var Q = \[([\s\S]*?)\];/)?.[1]
  expect(list).toBeDefined()
  const stones = [...list!.matchAll(/\{ t: '([^']*)', o: \[([^\]]*)\], a: '([^']*)', m: '([^']*)' \}/g)].map(([, t, o, a, m]) => ({
    text: t,
    options: [...o.matchAll(/'([^']*)'/g)].map((x) => x[1]),
    answer: a,
    level: m,
  }))
  expect(stones).toEqual(STAIR.map(({ text, options, answer, level }) => ({ text, options, answer, level })))
})
