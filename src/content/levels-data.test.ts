import n3 from './data/course-n3.json'
import n4 from './data/course-n4.json'
import n5 from './data/course-n5.json'
import { JLPT_LEVELS, type Course } from './types'

const courses = [n5, n4, n3] as unknown as Course[]

test.each(courses.map((c) => [c.level, c] as const))('the %s course teaches only its own kanji, once each', (level, c) => {
  expect(c.kanji.every((k) => k.level === level)).toBe(true)
  expect(new Set(c.kanji.map((k) => k.char)).size).toBe(c.kanji.length)
})

test('N5 has 80 kanji, N4 has 166 and N3 has 367', () => {
  expect(courses.map((c) => c.kanji.length)).toEqual([80, 166, 367])
})

test("every word’s kanji are taught in its course or an earlier one", () => {
  const taughtBy = new Map(courses.flatMap((c) => c.kanji.map((k) => [k.char, JLPT_LEVELS.indexOf(c.level)] as const)))
  for (const c of courses)
    for (const w of c.words) for (const ch of w.kanji) expect(taughtBy.get(ch), `${w.word} in ${c.level}`).toBeLessThanOrEqual(JLPT_LEVELS.indexOf(c.level))
})

test('no word is in two courses', () => {
  const ids = courses.flatMap((c) => [...c.words.map((w) => w.id), ...Object.keys(c.covered)])
  expect(new Set(ids).size).toBe(ids.length)
})

test('nearly every reading can be asked: it has an example word with the part highlighted', () => {
  for (const c of courses) {
    const readings = c.kanji.flatMap((k) => k.highlights)
    expect(readings.filter((h) => h === null).length / readings.length, c.level).toBeLessThan(0.01)
  }
})
