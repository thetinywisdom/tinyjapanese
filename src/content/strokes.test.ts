import { getStrokes, STROKE_VIEWBOX } from './strokes'

test('loads a kanji or kana stroke by stroke, in order', async () => {
  expect(STROKE_VIEWBOX).toBe(109)
  expect((await getStrokes('七'))?.length).toBe(2)
  expect((await getStrokes('語'))?.length).toBe(14)
  expect((await getStrokes('あ'))?.length).toBe(3)
  expect(await getStrokes('x')).toBeNull()
})
