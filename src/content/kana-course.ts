import data from './data/kana.json'
import type { Kana } from './types'

/** The kana course in teaching order: hiragana, then katakana. */
const kana = data as Kana[]
export default kana

/** The course split into its lessons, a row of the kana table each. */
export function kanaLessons(): string[][] {
  const lessons: string[][] = []
  for (const k of kana) {
    if (lessons.length && kana.find((x) => x.char === lessons[lessons.length - 1][0])?.row === k.row)
      lessons[lessons.length - 1].push(k.char)
    else lessons.push([k.char])
  }
  return lessons
}
