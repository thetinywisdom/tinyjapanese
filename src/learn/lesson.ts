import kanaCourse, { kanaLessons } from '@/content/kana-course'
import type { Course, CourseKanji, Kana, Word } from '@/content/types'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { kanaId, kanaQuestions, kanjiId, meaningQuestion, readingQuestions, wordId, wordQuestions, type Question } from './questions'
import { shuffle, type Rng } from './random'

export type LessonItem =
  | { kind: 'kanji'; id: string; kanji: CourseKanji }
  | { kind: 'word'; id: string; word: Word }
  | { kind: 'kana'; id: string; kana: Kana }

const meaningPool = (course: Course) => [...course.kanji.map((k) => k.meaning), ...course.words.map((w) => w.meaning)]

export function courseItem(course: Course, id: string): LessonItem | null {
  if (id.startsWith('kana:')) {
    const kana = kanaCourse.find((k) => kanaId(k.char) === id)
    return kana ? { kind: 'kana', id, kana } : null
  }
  if (id.startsWith('kanji:')) {
    const kanji = course.kanji.find((k) => kanjiId(k.char) === id)
    return kanji ? { kind: 'kanji', id, kanji } : null
  }
  const word = course.words.find((w) => wordId(w.id) === id)
  return word ? { kind: 'word', id, word } : null
}

/** The next items to teach. Starting from kana: the next row of the kana table until all are learned.
 * Then words whose kanji are all learned first, then kanji in teaching order. */
export function nextLesson(course: Course, progress: Progress, size = 5): LessonItem[] {
  const learned = (id: string) => id in progress.items
  if (progress.settings.startLevel === 'kana') {
    const row = kanaLessons()
      .map((l) => l.filter((c) => !learned(kanaId(c))))
      .find((l) => l.length)
    if (row) return row.map((c) => ({ kind: 'kana', id: kanaId(c), kana: kanaCourse.find((k) => k.char === c)! }))
  }
  const words: LessonItem[] = course.words
    .filter((w) => !learned(wordId(w.id)) && w.kanji.every((c) => learned(kanjiId(c))))
    .map((word) => ({ kind: 'word', id: wordId(word.id), word }))
  const kanji: LessonItem[] = course.kanji
    .filter((k) => !learned(kanjiId(k.char)))
    .map((k) => ({ kind: 'kanji', id: kanjiId(k.char), kanji: k }))
  return [...words, ...kanji].slice(0, size)
}

function meaningOf(item: Extract<LessonItem, { kind: 'kanji' | 'word' }>, course: Course, rng: Rng): Question {
  return item.kind === 'kanji'
    ? meaningQuestion(item.id, item.kanji.char, item.kanji.meaning, meaningPool(course), rng)
    : meaningQuestion(item.id, item.word.word, item.word.meaning, meaningPool(course), rng)
}

/** Practice straight after teaching: every reading and the meaning of each kanji; a word's reading and meaning. */
export function lessonQuestions(items: LessonItem[], course: Course, rng: Rng): Question[] {
  return shuffle(
    items.flatMap((item) =>
      item.kind === 'kanji'
        ? [...readingQuestions(item.kanji), meaningOf(item, course, rng)]
        : item.kind === 'kana'
          ? kanaQuestions(item.kana, rng)
          : wordQuestions(item.word, meaningPool(course), rng),
    ),
    rng,
  )
}

/** One review of an item: its meaning and one reading, a different reading each time. */
export function reviewQuestions(item: LessonItem, progress: ItemProgress, course: Course, rng: Rng): Question[] {
  if (item.kind === 'word') return wordQuestions(item.word, meaningPool(course), rng)
  if (item.kind === 'kana') return [kanaQuestions(item.kana, rng)[0]]
  const readings = readingQuestions(item.kanji)
  const reading = readings[(progress.reviews ?? 0) % readings.length]
  return shuffle([reading, meaningOf(item, course, rng)], rng)
}
