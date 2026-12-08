import kanaCourse, { kanaLessons } from '@/content/kana-course'
import { courseLevelOfWord } from '@/content/levels'
import { JLPT_LEVELS, type Course, type CourseKanji, type JlptLevel, type Kana, type Word } from '@/content/types'
import type { ItemProgress, Progress } from '@/lib/progress/types'
import { kanaId, kanaQuestions, kanjiId, meaningQuestion, readingQuestions, wordId, wordQuestions, type Question } from './questions'
import { shuffle, type Rng } from './random'
import { EXCEPTIONS, exceptionId, exceptionQuestion, FORMS, formId, formQuestion, metForms, type VerbException, type VerbForm } from './verbs'
import { VERBS, type Verb } from '@/content/verbs'
import { grammarNow, type GrammarPattern } from '@/content/grammar'
import { blankQuestion, grammarId, grammarMeaning, grammarQuestions } from './grammar'

export type LessonItem =
  | { kind: 'kanji'; id: string; kanji: CourseKanji }
  | { kind: 'word'; id: string; word: Word }
  | { kind: 'kana'; id: string; kana: Kana }
  | { kind: 'form'; id: string; form: VerbForm }
  | { kind: 'exception'; id: string; exception: VerbException }
  | { kind: 'grammar'; id: string; pattern: GrammarPattern }

const meaningPool = (course: Course) => [...course.kanji.map((k) => k.meaning), ...course.words.map((w) => w.meaning)]

export function courseItem(course: Course, id: string): LessonItem | null {
  if (id.startsWith('grammar:')) {
    // Grammar loads on demand: until it has, a learned pattern can’t be reviewed yet.
    const pattern = grammarNow()?.find((p) => grammarId(p.id) === id)
    return pattern ? { kind: 'grammar', id, pattern } : null
  }
  if (id.startsWith('form:')) {
    const form = FORMS.find((f) => formId(f.key) === id)
    return form ? { kind: 'form', id, form } : null
  }
  if (id.startsWith('exception:')) {
    const exception = EXCEPTIONS.find((e) => exceptionId(e.key) === id)
    return exception ? { kind: 'exception', id, exception } : null
  }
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

/** The next items to teach, at most two of them words. Starting from kana: the next row of the kana table until all are learned.
 * Then words whose kanji are all learned first, then kanji in teaching order. */
export function nextLesson(course: Course, progress: Progress, size = 5): LessonItem[] {
  const learned = (id: string) => id in progress.items
  // Starting at a later level skips the earlier ones: their kanji count as known, nothing of them is taught.
  const start = progress.settings.startLevel
  const from = start && start !== 'kana' ? JLPT_LEVELS.indexOf(start) : 0
  const skipped = (l: JlptLevel) => JLPT_LEVELS.indexOf(l) < from
  const skippedKanji = new Set(course.kanji.filter((k) => skipped(k.level)).map((k) => k.char))
  const known = (c: string) => skippedKanji.has(c) || learned(kanjiId(c))
  if (progress.settings.startLevel === 'kana') {
    const row = kanaLessons()
      .map((l) => l.filter((c) => !learned(kanaId(c))))
      .find((l) => l.length)
    if (row) return row.map((c) => ({ kind: 'kana', id: kanaId(c), kana: kanaCourse.find((k) => k.char === c)! }))
  }
  const words: LessonItem[] = course.words
    .filter((w) => !learned(wordId(w.id)) && !skipped(courseLevelOfWord(w)) && w.kanji.every(known))
    .map((word) => ({ kind: 'word', id: wordId(word.id), word }))
  const kanji: LessonItem[] = course.kanji.filter((k) => !known(k.char)).map((k) => ({ kind: 'kanji', id: kanjiId(k.char), kanji: k }))
  // At most two words a lesson, so new kanji keep coming when many words open up at once (a new level).
  const first = [...words.slice(0, 2), ...kanji].slice(0, size)
  return [...first, ...words.slice(2)].slice(0, size)
}

function meaningOf(item: Extract<LessonItem, { kind: 'kanji' | 'word' }>, course: Course, rng: Rng): Question {
  return item.kind === 'kanji'
    ? meaningQuestion(item.id, item.kanji.char, item.kanji.meaning, meaningPool(course), rng)
    : meaningQuestion(item.id, item.word.word, item.word.meaning, meaningPool(course), rng)
}

/** Practice straight after teaching: every reading and the meaning of each kanji; a word’s reading and meaning. */
/** `verbs`: the verbs a form is practised on (see practiceVerbs). */
export function lessonQuestions(items: LessonItem[], course: Course, rng: Rng, verbs: Verb[] = VERBS): Question[] {
  return shuffle(
    items.flatMap((item) =>
      item.kind === 'kanji'
        ? [...readingQuestions(item.kanji), meaningOf(item, course, rng)]
        : item.kind === 'kana'
          ? kanaQuestions(item.kana, rng)
          : item.kind === 'form'
            ? item.form.practice(rng, verbs)
            : item.kind === 'exception'
              ? [exceptionQuestion(item.exception, item.exception.lesson)]
            : item.kind === 'grammar'
              ? grammarQuestions(item.pattern, grammarNow() ?? [item.pattern], rng)
              : wordQuestions(item.word, meaningPool(course), rng),
    ),
    rng,
  )
}

/**
 * One review of an item: its meaning and one reading, a different reading each time.
 * `learned` tells which other items are known, so an exception is only asked in forms already taught.
 */
export function reviewQuestions(
  item: LessonItem,
  progress: ItemProgress,
  course: Course,
  rng: Rng,
  learned: (id: string) => boolean = () => false,
  verbs: Verb[] = VERBS,
): Question[] {
  if (item.kind === 'word') return wordQuestions(item.word, meaningPool(course), rng)
  if (item.kind === 'kana') return [kanaQuestions(item.kana, rng)[0]]
  // A verb form on any practice verb: knowing the form means making it for verbs not seen before.
  if (item.kind === 'grammar') {
    const all = grammarNow() ?? [item.pattern]
    return [(progress.reviews ?? 0) % 2 === 0 ? blankQuestion(item.pattern, rng) : grammarMeaning(item.pattern, all, rng)]
  }
  if (item.kind === 'form') return [formQuestion(item.form.key, verbs[Math.floor(rng() * verbs.length)])]
  if (item.kind === 'exception') {
    const forms = metForms(item.exception, learned)
    return [exceptionQuestion(item.exception, forms[Math.floor(rng() * forms.length)])]
  }
  const readings = readingQuestions(item.kanji)
  const reading = readings[(progress.reviews ?? 0) % readings.length]
  return shuffle([reading, meaningOf(item, course, rng)], rng)
}
